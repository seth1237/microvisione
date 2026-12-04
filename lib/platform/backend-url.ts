export const LOCAL_ACCORD_API_URL = 'http://127.0.0.1:4000'
export const DEPLOYED_ACCORD_API_URL = 'https://micro.codewithseth.co.ke'
export const DEFAULT_ACCORD_API_URL = LOCAL_ACCORD_API_URL

function isLocalHost(hostname: string) {
  return hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '::1'
}

function normalizeApiUrl(url: string) {
  const trimmed = url.trim().replace(/\/$/, '')
  if (!trimmed) return ''
  try {
    const parsed = new URL(trimmed)
    if (parsed.hostname === 'localhost' || parsed.hostname === '::1') {
      parsed.hostname = '127.0.0.1'
    }
    return parsed.toString().replace(/\/$/, '')
  } catch {
    return trimmed
  }
}

function envApiUrl() {
  return normalizeApiUrl(process.env.MICROVISION_API_URL || process.env.ACCORD_API_URL || '')
}

function onVercel() {
  return process.env.VERCEL === '1'
}

export function accordApiUrl() {
  const fromEnv = envApiUrl()
  if (fromEnv) {
    try {
      const local = isLocalHost(new URL(fromEnv).hostname)
      if (local && onVercel()) {
        // Vercel cannot reach 127.0.0.1 on the VPS.
      } else {
        return fromEnv
      }
    } catch {
      return fromEnv
    }
  }
  return onVercel() ? DEPLOYED_ACCORD_API_URL : LOCAL_ACCORD_API_URL
}

export function apiHostIsLocal() {
  try {
    return isLocalHost(new URL(accordApiUrl()).hostname)
  } catch {
    return true
  }
}

function apiIsPublicHost() {
  return !apiHostIsLocal()
}

/** The public site reads the catalogue from the API. MySQL on this process is not required. */
export function catalogueApiSelected() {
  if (envApiUrl()) return true
  if (onVercel()) return true
  if (process.env.NODE_ENV === 'production') return true
  if (process.env.MYSQL_HOST && process.env.MYSQL_USER && process.env.MYSQL_DATABASE) return true
  return apiIsPublicHost()
}

export function publicAssetUrl(value: string | null | undefined) {
  const url = String(value || '').trim()
  if (!url) return undefined
  if (/^(https?:|data:|blob:)/i.test(url)) return url
  if (url.startsWith('//')) return `https:${url}`
  if (url.startsWith('/')) {
    // Keep /api/media/... relative when the API is on this machine so browsers
    // hit www.microvisione.com (nginx/Next) instead of 127.0.0.1.
    return apiIsPublicHost() ? `${accordApiUrl()}${url}` : url
  }
  return url
}

export function accordApiPath(path: string) {
  const suffix = path.startsWith('/') ? path : `/${path}`
  return `${accordApiUrl()}${suffix}`
}
