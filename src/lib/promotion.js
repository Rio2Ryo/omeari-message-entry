/** Blank shop-promotion form state (the image is tracked separately). */
export function emptyPromotion() {
  return { shopName: '', catchphrase: '', description: '', url: '' }
}

/** True when every text field is blank (whitespace-only counts as blank). */
export function isPromotionEmpty(promo) {
  return ['shopName', 'catchphrase', 'description', 'url'].every(
    (key) => !String(promo[key] ?? '').trim(),
  )
}

function parseUrl(value) {
  try {
    return new URL(value)
  } catch {
    return null
  }
}

/**
 * Validate an optional shop URL. Only http/https links are allowed (so the
 * rendered link is always safe); scheme-less domains get https:// prepended.
 * Returns { status: 'empty' | 'valid' | 'invalid', href }.
 */
export function validateShopUrl(raw) {
  const value = String(raw ?? '').trim()
  if (!value) return { status: 'empty', href: null }
  let url = parseUrl(value)
  if (!url && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) {
    url = parseUrl('https://' + value)
  }
  if (
    !url ||
    (url.protocol !== 'http:' && url.protocol !== 'https:') ||
    !url.hostname.includes('.')
  ) {
    return { status: 'invalid', href: null }
  }
  return { status: 'valid', href: url.href }
}

/** True for files the promotion image input should accept. */
export function isImageFile(file) {
  return !!file && typeof file.type === 'string' && file.type.startsWith('image/')
}
