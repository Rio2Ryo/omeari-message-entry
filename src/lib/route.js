export const DEFAULT_PATH = '/default'
export const CUSTOMIZE_PATH = '/customize'

/**
 * Map a location pathname to a page mode. Unknown paths (including `/`) fall
 * back to the default page; `redirect` is the canonical path to replace the
 * URL with, or null when the pathname is already canonical.
 */
export function resolveRoute(pathname) {
  const raw = String(pathname ?? '/')
  const path = raw.replace(/\/+$/, '') || '/'
  if (path === CUSTOMIZE_PATH) {
    return { mode: 'customize', redirect: raw === CUSTOMIZE_PATH ? null : CUSTOMIZE_PATH }
  }
  if (path === DEFAULT_PATH) {
    return { mode: 'default', redirect: raw === DEFAULT_PATH ? null : DEFAULT_PATH }
  }
  return { mode: 'default', redirect: DEFAULT_PATH }
}
