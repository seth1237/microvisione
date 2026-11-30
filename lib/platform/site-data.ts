import { cache } from 'react'
import { cookies } from 'next/headers'
import { accordApiPath } from '@/lib/platform/backend-url'
import type { Catalog, CatalogProduct } from '@/lib/platform/catalog'
import type { Catalogue, CertificationLogo, CompanyProfilePage, EventPost, Installation, ManufacturerSubmission, Offer, RedirectRule } from '@/lib/platform/content'
import { type SurveyResponse, type SurveySession, surveyReport } from '@/lib/platform/endyear-survey'
import { isMysqlConfigured, mysqlListEndyearSurveys, mysqlListEndyearSurveySessions } from '@/lib/platform/mysql'
import { rememberedSurveySessions, rememberedSurveys } from '@/lib/platform/survey-store'
import { hiddenManufacturerDisplayName, isPartnerLogo, partnerDisplayName } from '@/lib/platform/partner-logos'
import type { JobApplication, JobPost } from '@/lib/platform/jobs'
import { emptySearchReport, parsePeriod as parseSearchPeriod, parseSearchKind, type SearchKind } from '@/lib/platform/search-analytics'
import { emptyVisitorReport, parsePeriod, type VisitorPeriod } from '@/lib/platform/visitor-report'

type Bootstrap = {
  catalog: Catalog
  showPrices: boolean
  jobCount: number
  offer: Offer | null
  headerOffers: Offer[]
}

const emptyCatalog: Catalog = { products: [], categories: [] }

const emptyBootstrap: Bootstrap = {
  catalog: emptyCatalog,
  showPrices: false,
  jobCount: 0,
  offer: null,
  headerOffers: [],
}

function isRetryableFetchError(error: unknown) {
  const code = (error as { cause?: { code?: string }; code?: string })?.cause?.code
    || (error as { code?: string }).code
  return code === 'ECONNREFUSED' || code === 'ECONNRESET'
}

function fetchErrorLabel(error: unknown) {
  const name = error instanceof Error ? error.name : ''
  if (name === 'TimeoutError' || name === 'AbortError') return 'timeout'
  const code = (error as { cause?: { code?: string }; code?: string })?.cause?.code
    || (error as { code?: string }).code
  return code || (error instanceof Error ? error.message : 'failed')
}

async function backendFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers)
  try {
    const store = await cookies()
    const cookie = store.getAll().map((item) => `${item.name}=${item.value}`).join('; ')
    if (cookie) headers.set('cookie', cookie)
  } catch {}
  return fetch(accordApiPath(path), {
    method: init.method || 'GET',
    headers,
    body: init.body,
    cache: 'no-store',
  })
}

async function backendJson<T>(path: string, init: RequestInit = {}): Promise<T | null> {
  const retries = path.includes('/bootstrap') ? 6 : 1
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      const response = await backendFetch(path, init)
      const payload = await response.json().catch(() => ({})) as T & { success?: boolean; message?: string }
      if (!response.ok) return null
      return payload
    } catch (error) {
      const retry = attempt < retries && isRetryableFetchError(error)
      if (retry) {
        await new Promise((resolveWait) => setTimeout(resolveWait, 300))
        continue
      }
      console.error(`Microvision API ${path} failed (${fetchErrorLabel(error)})`)
      return null
    }
  }
  return null
}

export const getSiteBootstrap = cache(async (): Promise<Bootstrap> => {
  const payload = await backendJson<Bootstrap & { success: boolean }>('/api/site/bootstrap')
  if (!payload) return emptyBootstrap
  return {
    catalog: payload.catalog || emptyCatalog,
    showPrices: payload.showPrices === true,
    jobCount: Number(payload.jobCount) || 0,
    offer: payload.offer || null,
    headerOffers: Array.isArray(payload.headerOffers) ? payload.headerOffers : [],
  }
})

export async function getCatalog(categoryIds?: string[]): Promise<Catalog> {
  if (categoryIds?.length) {
    const payload = await backendJson<{ catalog: Catalog }>(`/api/catalog?categoryIds=${encodeURIComponent(categoryIds.join(','))}`)
    return payload?.catalog || emptyCatalog
  }
  return (await getSiteBootstrap()).catalog
}

export async function getFullCatalog(): Promise<Catalog> {
  const payload = await backendJson<{ catalog: Catalog }>('/api/admin/catalog')
  if (payload?.catalog) return payload.catalog
  const fallback = await backendJson<{ catalog: Catalog }>('/api/catalog')
  return fallback?.catalog || emptyCatalog
}

export async function getCatalogProduct(idOrSlug: string): Promise<CatalogProduct | null> {
  const payload = await backendJson<{ data: CatalogProduct }>(`/api/products/${encodeURIComponent(idOrSlug)}`)
  return payload?.data || null
}

export async function getRelatedProducts(product: CatalogProduct, limit = 8): Promise<CatalogProduct[]> {
  const catalog = await getCatalog()
  return catalog.products
    .filter((item) => item.categoryId === product.categoryId && item.slug !== product.slug)
    .slice(0, limit)
}

export async function getPriceVisibility() {
  return (await getSiteBootstrap()).showPrices
}

export async function listJobs(publishedOnly = false): Promise<JobPost[]> {
  const path = publishedOnly ? '/api/jobs' : '/api/admin/jobs'
  const payload = await backendJson<{ data: JobPost[] }>(path)
  return payload?.data || []
}

export async function listJobApplications(): Promise<JobApplication[]> {
  const payload = await backendJson<{ data: JobApplication[] }>('/api/admin/job-applications')
  return payload?.data || []
}

export async function getJobBySlug(slug: string): Promise<JobPost | null> {
  const payload = await backendJson<{ data: JobPost }>(`/api/jobs/${encodeURIComponent(slug)}`)
  return payload?.data || null
}

export async function listOffers(publishedOnly = true): Promise<Offer[]> {
  const path = publishedOnly ? '/api/offers' : '/api/admin/offers'
  const payload = await backendJson<{ data: Offer[] }>(path)
  return payload?.data || []
}

export async function getOfferBySlug(slug: string): Promise<Offer | null> {
  const payload = await backendJson<{ data: Offer }>(`/api/offers/${encodeURIComponent(slug)}`)
  return payload?.data || null
}

export async function getOfferAnalytics() {
  const payload = await backendJson<{
    data: {
      clicks: number
      whatsapp: number
      products: Array<{ productId: string; productName: string; clicks: number; whatsapp: number }>
      events: import('@/lib/platform/content').OfferEvent[]
    }
  }>('/api/admin/offers/stats')
  return payload?.data || { clicks: 0, whatsapp: 0, products: [], events: [] }
}

export async function listEvents(publishedOnly = true): Promise<EventPost[]> {
  const path = publishedOnly ? '/api/events' : '/api/admin/events'
  const payload = await backendJson<{ data: EventPost[] }>(path)
  return payload?.data || []
}

export async function getEventBySlug(slug: string): Promise<EventPost | null> {
  const payload = await backendJson<{ data: EventPost }>(`/api/events/${encodeURIComponent(slug)}`)
  return payload?.data || null
}

export async function listInstallations(publishedOnly = true): Promise<Installation[]> {
  const path = publishedOnly ? '/api/installations' : '/api/admin/installations'
  const payload = await backendJson<{ data: Installation[] }>(path)
  return payload?.data || []
}

export async function getInstallationBySlug(slug: string): Promise<Installation | null> {
  const payload = await backendJson<{ data: Installation }>(`/api/installations/${encodeURIComponent(slug)}`)
  return payload?.data || null
}

export async function listCompanyProfilePages(publishedOnly = true): Promise<CompanyProfilePage[]> {
  const path = publishedOnly ? '/api/company-profile' : '/api/admin/company-profile'
  const payload = await backendJson<{ data: CompanyProfilePage[] }>(path)
  return payload?.data || []
}

export async function getCompanyProfileDownload(admin = false) {
  const path = admin ? '/api/admin/company-profile' : '/api/company-profile'
  const payload = await backendJson<{ download?: { available?: boolean; filename?: string } | null }>(path)
  if (!payload?.download?.available) return null
  return payload.download.filename || 'company-profile.pdf'
}

export async function listCatalogues(): Promise<Catalogue[]> {
  const payload = await backendJson<{ data: Catalogue[] }>('/api/catalogues')
  return payload?.data || []
}

export async function listRedirects(): Promise<RedirectRule[]> {
  const payload = await backendJson<{ data: RedirectRule[] }>('/api/admin/redirects')
  return payload?.data || []
}

export async function hiddenAdminManufacturerKeys() {
  const certificates = await backendJson<{ data: CertificationLogo[] }>('/api/admin/certifications')
  return new Set((certificates?.data || []).flatMap((item) => {
    const name = hiddenManufacturerDisplayName(item.name)
    return name ? [name.toLowerCase().replace(/[^a-z0-9]+/g, '')] : []
  }))
}

export async function listManufacturers() {
  const [payload, certificates] = await Promise.all([
    backendJson<{ data: ManufacturerSubmission[] }>('/api/admin/manufacturers'),
    backendJson<{ data: CertificationLogo[] }>('/api/admin/certifications'),
  ])
  const saved = payload?.data || []
  const partnerKey = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '')
  const hidden = new Set((certificates?.data || []).flatMap((item) => {
    const name = hiddenManufacturerDisplayName(item.name)
    return name ? [partnerKey(name)] : []
  }))
  const partners = (certificates?.data || []).flatMap((item) => {
    const companyName = partnerDisplayName(item.name)
    if (hiddenManufacturerDisplayName(item.name) || !isPartnerLogo(item) || !companyName || !item.image?.secureUrl) return []
    const partner: ManufacturerSubmission = {
      _id: item._id,
      companyName,
      contactName: '',
      email: '',
      phone: '',
      website: '',
      productsOfInterest: '',
      notes: '',
      brochure: null,
      logo: item.image,
      status: 'approved',
      token: '',
      adminNote: '',
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    }
    return [partner]
  })
  const withLogos = saved.flatMap((item) => {
    if (hidden.has(partnerKey(item.companyName))) return []
    if (item.logo?.secureUrl) return [item]
    const logo = partners.find((partner) => partnerKey(partner.companyName) === partnerKey(item.companyName))?.logo
    return [logo ? { ...item, logo } : item]
  })
  const names = new Set(withLogos.map((item) => partnerKey(item.companyName)))
  return [...withLogos, ...partners.filter((item) => !names.has(partnerKey(item.companyName)) && !hidden.has(partnerKey(item.companyName)))]
}

export async function catalogueAnalytics() {
  const payload = await backendJson<{ data: { total?: number; catalogues?: Catalogue[]; recent?: unknown[] } }>('/api/admin/catalogues')
  return {
    total: Number(payload?.data?.total) || 0,
    catalogues: payload?.data?.catalogues || [],
    recent: payload?.data?.recent || [],
  }
}

export function categoryActivity<T extends { categoryId: string; categoryName: string }>(
  rows: T[],
  category: { _id: string; slug: string; name: string },
) {
  return rows.find((row) =>
    row.categoryId === category._id
    || row.categoryId === category.slug
    || (row.categoryName && row.categoryName === category.name),
  )
}

export async function getCategoryPerformance() {
  const payload = await backendJson<{ data: Awaited<ReturnType<typeof import('@/lib/platform/mongodb').getCategoryPerformance>> }>('/api/admin/performance')
  return payload?.data || []
}

export async function getVisitorStats() {
  const payload = await backendJson<{ data: Awaited<ReturnType<typeof import('@/lib/platform/mongodb').getVisitorStats>> }>('/api/admin/visitors')
  return payload?.data || {
    today: { date: '', visitors: 0, pageviews: 0, newVisitors: 0 },
    days: [],
  }
}

export async function getVisitorReport(query?: { period?: VisitorPeriod; from?: string; to?: string }) {
  const period = parsePeriod(query?.period)
  const params = new URLSearchParams()
  params.set('period', period)
  if (query?.from) params.set('from', query.from)
  if (query?.to) params.set('to', query.to)
  const payload = await backendJson<{ data: Awaited<ReturnType<typeof import('@/lib/platform/mongodb').getVisitorReport>> }>(`/api/admin/visitors?${params}`)
  return payload?.data || emptyVisitorReport(period)
}

export async function getSearchReport(query?: {
  period?: VisitorPeriod
  from?: string
  to?: string
  q?: string
  kind?: SearchKind
}) {
  const period = parseSearchPeriod(query?.period)
  const params = new URLSearchParams()
  params.set('period', period)
  if (query?.from) params.set('from', query.from)
  if (query?.to) params.set('to', query.to)
  if (query?.q) params.set('q', query.q)
  if (query?.kind) params.set('kind', parseSearchKind(query.kind))
  const payload = await backendJson<{ data: Awaited<ReturnType<typeof import('@/lib/platform/mongodb').getSearchReport>> }>(`/api/admin/search?${params}`)
  return payload?.data || emptySearchReport(period)
}

export async function siteJobCount() {
  return (await getSiteBootstrap()).jobCount
}

export async function listCheckoutOrders() {
  const payload = await backendJson<{ data: Awaited<ReturnType<typeof import('@/lib/platform/checkout-data').listCheckoutOrders>> }>('/api/admin/orders')
  return payload?.data || []
}

export async function getCustomerAccount() {
  const payload = await backendJson<{ data: import('@/lib/platform/customers').CustomerAccount }>('/api/account/me')
  return payload?.data || null
}

export async function getAccountDashboard() {
  const payload = await backendJson<{
    data: {
      account: import('@/lib/platform/customers').CustomerAccount
      orders: Awaited<ReturnType<typeof import('@/lib/platform/account-data').listAccountOrders>>
      viewed?: Awaited<ReturnType<typeof import('@/lib/platform/account-data').listAccountInterest>>
      bought?: Awaited<ReturnType<typeof import('@/lib/platform/account-data').listAccountPurchases>>
    }
  }>('/api/account/orders')
  if (!payload?.data) return null
  return {
    account: payload.data.account,
    orders: payload.data.orders || [],
    viewed: payload.data.viewed || [],
    bought: payload.data.bought || [],
  }
}

export async function listQuoteEnquiries<T = Record<string, unknown>>() {
  const payload = await backendJson<{ data: T[] }>('/api/admin/enquiries')
  return payload?.data || []
}

export const emptySurveyReport = surveyReport([])

export async function listEndyearSurveys(): Promise<SurveyResponse[]> {
  const { rows } = await listEndyearSurveyAdmin()
  return rows
}

export async function listEndyearSurveyAdmin(): Promise<{ rows: SurveyResponse[]; sessions: SurveySession[] }> {
  const rememberedRows = await rememberedSurveys()
  const rememberedSessions = await rememberedSurveySessions()
  if (isMysqlConfigured()) {
    const [rows, sessions] = await Promise.all([
      mysqlListEndyearSurveys().catch(() => []),
      mysqlListEndyearSurveySessions().catch(() => []),
    ])
    const seen = new Set(rows.map((row) => row.responseId))
    const sessionSeen = new Set(sessions.map((session) => session.sessionId))
    return {
      rows: [...rows, ...rememberedRows.filter((row) => !seen.has(row.responseId))],
      sessions: [...sessions, ...rememberedSessions.filter((session) => !sessionSeen.has(session.sessionId))],
    }
  }
  return { rows: rememberedRows, sessions: rememberedSessions }
}

export async function listClientInterestBoard() {
  const payload = await backendJson<{ data: Awaited<ReturnType<typeof import('@/lib/platform/account-data').listClientInterestBoard>> }>('/api/admin/interest')
  return payload?.data || []
}
