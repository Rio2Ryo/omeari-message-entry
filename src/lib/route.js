export const DEFAULT_PATH = '/default'
export const CUSTOMIZE_PATH = '/customize'
export const STORE_PARAM = 'store'

/**
 * Pull the store slug out of a location search string. Returns the raw
 * (trimmed) value so lookups stay exact-match, or null when the parameter is
 * absent or blank. Never throws on malformed input.
 */
export function extractStoreSlug(search) {
  const params = new URLSearchParams(String(search ?? ''))
  const value = (params.get(STORE_PARAM) ?? '').trim()
  return value || null
}

/**
 * Map a location pathname + search to a page mode. Unknown paths (including
 * `/`) fall back to the default page; `redirect` is the canonical path to
 * replace the URL with, or null when the pathname is already canonical.
 * `storeSlug` is the requested store on /customize (null elsewhere or when
 * no store was requested) — looking it up is the caller's job.
 */
export function resolveRoute(pathname, search) {
  const raw = String(pathname ?? '/')
  const path = raw.replace(/\/+$/, '') || '/'
  if (path === CUSTOMIZE_PATH) {
    return {
      mode: 'customize',
      redirect: raw === CUSTOMIZE_PATH ? null : CUSTOMIZE_PATH,
      storeSlug: extractStoreSlug(search),
    }
  }
  if (path === DEFAULT_PATH) {
    return {
      mode: 'default',
      redirect: raw === DEFAULT_PATH ? null : DEFAULT_PATH,
      storeSlug: null,
    }
  }
  return { mode: 'default', redirect: DEFAULT_PATH, storeSlug: null }
}
