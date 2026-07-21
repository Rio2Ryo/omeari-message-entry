import { describe, it, expect } from 'vitest'
import {
  emptyPromotion,
  isImageFile,
  isPromotionEmpty,
  validateShopUrl,
} from './promotion.js'

describe('validateShopUrl', () => {
  it('treats a blank value as empty (optional field), not an error', () => {
    expect(validateShopUrl('')).toEqual({ status: 'empty', href: null })
    expect(validateShopUrl('   ')).toEqual({ status: 'empty', href: null })
  })

  it('accepts http(s) URLs and returns a normalized href', () => {
    expect(validateShopUrl('https://example.com/shop')).toEqual({
      status: 'valid',
      href: 'https://example.com/shop',
    })
    expect(validateShopUrl('http://example.com').status).toBe('valid')
  })

  it('auto-prefixes https:// for scheme-less domains', () => {
    expect(validateShopUrl('example.com/menu')).toEqual({
      status: 'valid',
      href: 'https://example.com/menu',
    })
  })

  it('rejects non-web schemes and unparsable values', () => {
    expect(validateShopUrl('javascript:alert(1)').status).toBe('invalid')
    expect(validateShopUrl('ftp://example.com').status).toBe('invalid')
    expect(validateShopUrl('not a url').status).toBe('invalid')
    expect(validateShopUrl('abc').status).toBe('invalid')
  })
})

describe('isImageFile', () => {
  it('accepts image/* mime types and rejects everything else', () => {
    expect(isImageFile({ type: 'image/png' })).toBe(true)
    expect(isImageFile({ type: 'image/jpeg' })).toBe(true)
    expect(isImageFile({ type: 'application/pdf' })).toBe(false)
    expect(isImageFile({ type: '' })).toBe(false)
    expect(isImageFile(null)).toBe(false)
  })
})

describe('promotion state helpers', () => {
  it('starts with all fields blank', () => {
    expect(emptyPromotion()).toEqual({
      shopName: '',
      catchphrase: '',
      description: '',
      url: '',
    })
  })

  it('reports empty only when every field is blank', () => {
    expect(isPromotionEmpty(emptyPromotion())).toBe(true)
    expect(isPromotionEmpty({ ...emptyPromotion(), shopName: '  ' })).toBe(true)
    expect(isPromotionEmpty({ ...emptyPromotion(), catchphrase: '渋谷いちばん' })).toBe(
      false,
    )
  })
})
