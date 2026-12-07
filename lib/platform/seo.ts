import type { Metadata } from 'next'
import { categoryHref, productCategoryHref, productHref, type CatalogProduct } from '@/lib/platform/catalog'
import { socialProfileUrls } from '@/lib/platform/socials'
import { COMPANY } from '@/lib/platform/utils'

export const DEFAULT_TITLE = 'Microvision Enterprises Ltd | Medical and laboratory equipment in Kenya'
export const DEFAULT_DESCRIPTION = `${COMPANY.name}. ${COMPANY.tagline} ${COMPANY.location}.`

export function absoluteUrl(path = '/') {
  const suffix = path.startsWith('/') ? path : `/${path}`
  return suffix === '/' ? COMPANY.url : `${COMPANY.url}${suffix}`
}

export function truncateMeta(text: string, max = 158) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, '')}…`
}

export function pageMetadata({
  title,
  description,
  path,
  image,
  imageType,
  index = true,
  absoluteTitle = false,
  type = 'website',
  keywords,
}: {
  title: string
  description: string
  path: string
  image?: string
  imageType?: string
  index?: boolean
  absoluteTitle?: boolean
  type?: 'website' | 'article'
  keywords?: string[]
}): Metadata {
  const url = absoluteUrl(path)
  const desc = truncateMeta(description)
  const ogImage = image
    ? image.startsWith('http')
      ? image
      : absoluteUrl(image)
    : absoluteUrl(COMPANY.logo)
  const ogImages = image
    ? [{ url: ogImage, alt: title, width: 1200, height: 630, type: imageType || 'image/jpeg' }]
    : [{ url: ogImage, alt: title, width: 1024, height: 341 }]
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: desc,
    keywords: keywords?.length ? keywords : undefined,
    alternates: { canonical: url },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title,
      description: desc,
      url,
      siteName: COMPANY.name,
      locale: 'en_KE',
      type,
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: desc,
      images: [ogImage],
    },
  }
}

export type CategorySeo = {
  title: string
  description: string
  h1: string
  lede: string
  heading: string
}

/** Copy mapped from 12-month Search Console queries already sending this site impressions. */
export const CATEGORY_SEO: Record<string, CategorySeo> = {
  laboratory: {
    title: 'Laboratory Equipment for Hospitals in Kenya',
    description:
      'Hematology, dry chemistry, coagulation and clinical chemistry analysers for hospital laboratories in Kenya. Request a quote from Microvision Enterprises Ltd.',
    h1: 'Laboratory equipment',
    lede: 'Analysers and lab instruments used in Kenyan hospital and clinic laboratories, from hematology and chemistry to coagulation.',
    heading: 'Hematology, chemistry and coagulation',
  },
  'diagnostic-products': {
    title: 'Diagnostic Products & Analysers',
    description:
      'Diagnostic analysers and point-of-care equipment for Kenyan laboratories, including immunoassay, blood gas and clinical chemistry systems.',
    h1: 'Diagnostic products',
    lede: 'Immunoassay, blood gas and chemistry systems used by hospital laboratories across Kenya.',
    heading: 'Diagnostic systems in the catalogue',
  },
  furniture: {
    title: 'Hospital Furniture | Beds, Overbed Tables & Cabinets',
    description:
      'Hospital beds, overbed tables, bedside cabinets and ward furniture supplied to facilities in Kenya. Request a quote from Microvision Enterprises Ltd.',
    h1: 'Hospital furniture',
    lede: 'Beds, overbed tables, cabinets and ward furniture for hospitals and clinics.',
    heading: 'Beds, tables and ward furniture',
  },
  maternity: {
    title: 'Maternity Equipment | Delivery Beds & Newborn Care',
    description:
      'Electric delivery beds, obstetric couches, baby incubators and infant warmers for maternity units in Kenya.',
    h1: 'Maternity equipment',
    lede: 'Delivery beds, obstetric couches and newborn-care equipment for maternity wards.',
    heading: 'Delivery and newborn care',
  },
  'theatre-intensive-care-unit': {
    title: 'Theatre & ICU Equipment',
    description:
      'Operating tables, patient monitors, suction units and intensive care equipment for theatre and ICU departments in Kenya.',
    h1: 'Theatre and ICU equipment',
    lede: 'Operating tables, monitors, suction and critical-care equipment for theatre and intensive care.',
    heading: 'Theatre, ICU and critical care',
  },
  'medical-training-materials': {
    title: 'Medical Training Manikins & CPR Models',
    description:
      'Adult CPR manikins, nursing manikins and clinical training models for medical schools and hospital training programmes in Kenya.',
    h1: 'Medical training materials',
    lede: 'CPR and nursing manikins used by training schools and hospital education teams.',
    heading: 'Manikins and training models',
  },
  homecare: {
    title: 'Homecare Equipment & Mobility Aids',
    description:
      'Wheelchairs, walking frames, crutches and home-care equipment supplied to patients and facilities in Kenya.',
    h1: 'Homecare equipment',
    lede: 'Mobility aids and home-care equipment for patients and outpatient programmes.',
    heading: 'Mobility and home care',
  },
  imaging: {
    title: 'Imaging Equipment | Ultrasound & X-ray',
    description:
      'Ultrasound machines, C-arm and digital X-ray systems for hospitals and diagnostic centres in Kenya.',
    h1: 'Imaging equipment',
    lede: 'Ultrasound, C-arm and X-ray systems for imaging departments.',
    heading: 'Ultrasound and X-ray',
  },
  renal: {
    title: 'Renal Equipment | Dialysis Chairs',
    description:
      'Electric dialysis chairs and renal-care equipment for dialysis units in Kenya.',
    h1: 'Renal equipment',
    lede: 'Dialysis chairs and related equipment for renal units.',
    heading: 'Dialysis and renal care',
  },
  cssd: {
    title: 'CSSD & Sterilization Equipment',
    description:
      'Central sterile supply equipment for hospital CSSD departments in Kenya.',
    h1: 'CSSD equipment',
    lede: 'Sterilization and central sterile supply equipment for hospital CSSD teams.',
    heading: 'Sterile supply',
  },
  dental: {
    title: 'Dental Equipment | Chairs & X-ray',
    description:
      'Dental chairs, dental X-ray units and clinic equipment for Kenyan dental practices.',
    h1: 'Dental equipment',
    lede: 'Chairs, X-ray units and clinic equipment for dental practices.',
    heading: 'Dental chairs and imaging',
  },
  'cold-chain': {
    title: 'Medical Cold Chain | Fridges & Freezers',
    description:
      'Blood bank refrigerators, medical freezers and cold-chain storage for laboratories and pharmacies in Kenya.',
    h1: 'Cold chain equipment',
    lede: 'Medical refrigerators and freezers for blood banks, pharmacies and laboratories.',
    heading: 'Fridges, freezers and blood storage',
  },
  engineering: {
    title: 'Biomedical Engineering Equipment',
    description:
      'Biomedical engineering tools and support equipment from Microvision Enterprises Ltd in Kenya.',
    h1: 'Engineering equipment',
    lede: 'Tools and equipment used by biomedical engineering teams.',
    heading: 'Biomedical engineering',
  },
  'chemistry-analyzers': {
    title: 'Chemistry analyzers in Kenya',
    description:
      'Clinical chemistry analyzers in Kenya from Microvision Enterprises Ltd: Gesan Chem 200, Chem 400, PICCOLO CHEM, AMS Liasys and Spotchem dry chemistry. Related Gesan Chem 600 and Chem 300 Plus enquiries — request a quotation.',
    h1: 'Chemistry Analyzers',
    lede: 'Clinical chemistry analyzers listed for hospital and laboratory use in Kenya.',
    heading: 'Wet and dry chemistry',
  },
  'hematology-analyzers': {
    title: 'Hematology analyzers in Kenya',
    description:
      'Hematology analyzers in Kenya, including Mythic 18, Mythic 60, Mythic 70 and Mythic 3CRP. Full haemogram equipment from Microvision Enterprises Ltd. Request a quotation.',
    h1: 'Hematology Analyzers',
    lede: 'Hematology analyzers listed for laboratories in Kenya.',
    heading: 'Full haemogram systems',
  },
  microscopes: {
    title: 'Microscopes in Kenya',
    description:
      'Laboratory and light microscopes in Kenya, including Magnus MX21i, Magnus Icon and Magnus Theia. Microscope dealers at Microvision Enterprises Ltd. Request a quotation.',
    h1: 'Microscopes',
    lede: 'Laboratory microscopes listed for teaching, clinical and bench use in Kenya.',
    heading: 'Laboratory microscopes',
  },
  'hemoglobin-meters': {
    title: 'HB meters and haemoglobin machines in Kenya',
    description:
      'HB meters, haemoglobin meters and portable hemoglobin test machines from Microvision Enterprises Ltd in Kenya. Request current pricing on a quotation.',
    h1: 'Hemoglobin Meters',
    lede: 'Hemoglobin meters for point-of-care and laboratory use in Kenya.',
    heading: 'HB and haemoglobin meters',
  },
  'blood-glucose-meters': {
    title: 'Glucometers and blood sugar machines in Kenya',
    description:
      'Bioland glucometers, Hypocount and blood sugar machines from Microvision Enterprises Ltd in Kenya. Diabetes and RBS machine quotations on request.',
    h1: 'Blood Glucose Meters',
    lede: 'Blood glucose meters listed for clinics and home monitoring in Kenya.',
    heading: 'Glucose meters',
  },
  'electrolyte-analyzers': {
    title: 'Electrolyte analyzers in Kenya',
    description:
      'Electrolyte analyzers in Kenya, including Eaglenos and Spotchem EL. Laboratory equipment suppliers: Microvision Enterprises Ltd.',
    h1: 'Electrolyte Analyzers',
    lede: 'Electrolyte analyzers listed for hospital and laboratory use in Kenya.',
    heading: 'Electrolyte systems',
  },
  'blood-gas-analyzers': {
    title: 'Blood gas analyzers in Kenya',
    description:
      'Blood gas analyzers from Microvision Enterprises Ltd in Kenya, including Eaglenos systems. Request a quotation.',
    h1: 'Blood Gas Analyzers',
    lede: 'Blood gas analyzers for critical care and laboratory use in Kenya.',
    heading: 'Blood gas systems',
  },
  'ultrasound-machines': {
    title: 'Ultrasound machines in Kenya',
    description:
      'Ultrasound machines in Kenya, including DUS 60 and Edan systems from Microvision Enterprises Ltd. Probe options confirmed on quotation.',
    h1: 'Ultrasound Machines',
    lede: 'Ultrasound machines listed for clinical facilities in Kenya.',
    heading: 'Ultrasound systems',
  },
  'coagulation-hemostasis': {
    title: 'Coagulometers in Kenya',
    description:
      'Coagulation analyzers in Kenya, including COAG 4D and Qlabs systems from Microvision Enterprises Ltd. Request a quotation.',
    h1: 'Coagulation & Hemostasis Analyzers',
    lede: 'Coagulation and hemostasis analyzers listed in the catalogue.',
    heading: 'Coagulation systems',
  },
  'chemiluminescence-analyzers': {
    title: 'iFlash immunoassay analyzers in Kenya',
    description:
      'Chemiluminescence immunoassay analyzers in Kenya, including iFlash 1800 and iFlash 1200, from Microvision Enterprises Ltd.',
    h1: 'Chemiluminescence Analyzers',
    lede: 'Chemiluminescence immunoassay analyzers listed for diagnostic laboratories.',
    heading: 'Immunoassay systems',
  },
  'urine-analyzers': {
    title: 'Urine analyzers in Kenya',
    description:
      'Urine analyzers in Kenya, including Aution 11, from Microvision Enterprises Ltd. Request a quotation.',
    h1: 'Urine Analyzers',
    lede: 'Urine analyzers listed in the Microvision catalogue.',
    heading: 'Urinalysis systems',
  },
  centrifuges: {
    title: 'Laboratory centrifuges in Kenya',
    description:
      'Laboratory centrifuges and centrifuge suppliers in Kenya from Microvision Enterprises Ltd. Centrifuge machine quotation on request.',
    h1: 'Centrifuges',
    lede: 'Laboratory centrifuges listed in the catalogue.',
    heading: 'Centrifuges',
  },
  'immunofluorescence-analyzers': {
    title: 'Fluorecare and immunofluorescence analyzers in Kenya',
    description:
      'Immunofluorescence analyzers in Kenya, including Fluorecare, from Microvision Enterprises Ltd. Request a quotation.',
    h1: 'Immunofluorescence Analyzers',
    lede: 'Immunofluorescence analyzers for diagnostic laboratories.',
    heading: 'Immunofluorescence',
  },
}

export function categorySeo(slug: string, name: string): CategorySeo {
  return (
    CATEGORY_SEO[slug] || {
      title: `${name} in Kenya`,
      description: `${name} from ${COMPANY.name}, laboratory equipment suppliers in Kenya. Request a quotation.`,
      h1: name,
      lede: `${name} currently listed for hospitals and clinics in Kenya.`,
      heading: `Products in ${name}`,
    }
  )
}

export function productMetaDescription(product: CatalogProduct) {
  if (product.seo?.seoDescription) return truncateMeta(product.seo.seoDescription)
  if (product.description) return truncateMeta(product.description)
  const brand = product.manufacturer ? `${product.manufacturer} ` : ''
  const category = product.categoryName || 'medical equipment'
  return truncateMeta(
    `${brand}${product.name} from ${COMPANY.name}. ${category} for hospitals and clinics in Kenya. Request a quote.`,
  )
}

export function productImageAlt(product: Pick<CatalogProduct, 'name' | 'categoryName' | 'seo'>, index?: number) {
  if (product.seo?.imageAlt) {
    return typeof index === 'number' && index > 0 ? `${product.seo.imageAlt}, photo ${index + 1}` : product.seo.imageAlt
  }
  const category = product.categoryName ? ` — ${product.categoryName}` : ''
  if (typeof index === 'number' && index > 0) return `${product.name}${category}, photo ${index + 1}`
  return `${product.name}${category}`
}

export type BreadcrumbCrumb = { name: string; path: string }

function breadcrumbItemUrl(path: string) {
  return path === '/' ? `${COMPANY.url}/` : absoluteUrl(path)
}

function withoutContext<T extends Record<string, unknown>>(node: T) {
  const { '@context': _context, ...rest } = node
  return rest
}

/** Visible trail and JSON-LD share this path: Home › Products › category › product. */
export function productBreadcrumbItems(
  product: Pick<CatalogProduct, 'name' | 'slug' | 'id' | 'categoryId' | 'categoryName'>,
): BreadcrumbCrumb[] {
  const crumbs: BreadcrumbCrumb[] = [
    { name: 'Home', path: '/' },
  ]
  if (product.categoryName) {
    crumbs.push({ name: product.categoryName, path: productCategoryHref(product) })
  }
  crumbs.push({ name: product.name, path: productHref(product) })
  return crumbs
}

export function breadcrumbJsonLd(items: BreadcrumbCrumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: breadcrumbItemUrl(crumb.path),
    })),
  }
}

export function productJsonLd(product: CatalogProduct, showPrices: boolean) {
  const url = absoluteUrl(productHref(product))
  const images = (product.images.length ? product.images : [product.image]).filter(Boolean) as string[]
  const imageUrls = (images.length ? images : [COMPANY.logo]).map((src) => (src.startsWith('http') ? src : absoluteUrl(src)))
  const offer: Record<string, unknown> = {
    '@type': 'Offer',
    url,
    priceCurrency: 'KES',
    availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    seller: {
      '@type': 'Organization',
      '@id': `${COMPANY.url}/#organization`,
      name: COMPANY.name,
      url: COMPANY.url,
    },
    itemCondition: 'https://schema.org/NewCondition',
  }
  if (showPrices && product.price > 0) offer.price = product.price
  const node: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description: productMetaDescription(product),
    sku: product.id,
    image: imageUrls,
    brand: {
      '@type': 'Brand',
      name: product.manufacturer || COMPANY.name,
    },
    url,
    mainEntityOfPage: url,
    offers: offer,
  }
  if (product.categoryName) node.category = product.categoryName
  if (product.manufacturer) {
    node.manufacturer = { '@type': 'Organization', name: product.manufacturer }
  }
  return node
}

/** Product template graph. Organization / LocalBusiness is emitted once in the root layout. */
export function productPageJsonLd(product: CatalogProduct, showPrices: boolean) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      withoutContext(productJsonLd(product, showPrices)),
      withoutContext(breadcrumbJsonLd(productBreadcrumbItems(product))),
    ],
  }
}

export function articleJsonLd(input: { title: string; description: string; path: string; date: string; image?: string }) {
  const image = input.image
    ? input.image.startsWith('http')
      ? input.image
      : absoluteUrl(input.image)
    : undefined
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.title,
    description: input.description,
    datePublished: input.date,
    image: image ? [image] : undefined,
    author: { '@type': 'Organization', name: COMPANY.name, url: COMPANY.url },
    publisher: { '@id': `${COMPANY.url}/#organization` },
    mainEntityOfPage: absoluteUrl(input.path),
  }
}

export function organizationJsonLd() {
  const nairobi = {
    '@type': 'PostalAddress',
    streetAddress: 'Loipi Plaza, Lunga Lunga Road',
    addressLocality: 'Nairobi',
    addressRegion: 'Nairobi',
    addressCountry: 'KE',
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'MedicalBusiness', 'LocalBusiness'],
        '@id': `${COMPANY.url}/#organization`,
        name: COMPANY.name,
        legalName: 'Microvision Enterprises Limited',
        alternateName: [
          COMPANY.shortName,
          'Microvision Enterprises',
          'Microvision Enterprises Limited',
          'Micro Vision Enterprises',
          'Micro Vision Enterprises Ltd',
          'Microvisione',
          'Microvison',
        ],
        url: COMPANY.url,
        logo: absoluteUrl(COMPANY.logo),
        image: absoluteUrl(COMPANY.logo),
        email: COMPANY.email,
        telephone: COMPANY.phone,
        sameAs: socialProfileUrls(),
        description: DEFAULT_DESCRIPTION,
        address: nairobi,
        areaServed: { '@type': 'Country', name: 'Kenya' },
        openingHours: ['Mo-Fr 08:00-17:00', 'Sa 08:00-13:00'],
      },
      {
        '@type': 'WebSite',
        '@id': `${COMPANY.url}/#website`,
        url: COMPANY.url,
        name: COMPANY.name,
        inLanguage: 'en-KE',
        publisher: { '@id': `${COMPANY.url}/#organization` },
      },
    ],
  }
}

export const HOME_TOPIC_LINKS = [
  { href: '/category/laboratory', label: 'Laboratory' },
  { href: '/category/diagnostic-products', label: 'Diagnostics' },
  { href: '/category/furniture', label: 'Hospital furniture' },
  { href: '/category/maternity', label: 'Maternity' },
  { href: '/category/theatre-intensive-care-unit', label: 'Theatre & ICU' },
  { href: '/category/medical-training-materials', label: 'Training manikins' },
  { href: '/biomedical-engineering-services.html', label: 'Biomedical services' },
] as const

export function relatedCategoryLinks(slug: string) {
  return HOME_TOPIC_LINKS.filter((link) => link.href !== categoryHref({ slug }))
}
