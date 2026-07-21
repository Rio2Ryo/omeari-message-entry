import { describe, it, expect } from 'vitest'
import { getStoreBySlug } from './stores.js'

describe('getStoreBySlug', () => {
  it('returns the demo store with showcase fields and products', () => {
    const store = getStoreBySlug('demo')
    expect(store).not.toBe(null)
    expect(store.slug).toBe('demo')
    expect(store.name).toBeTruthy()
    expect(store.tagline).toBeTruthy()
    expect(store.intro).toBeTruthy()
    expect(Array.isArray(store.products)).toBe(true)
    expect(store.products.length).toBeGreaterThanOrEqual(2)
    for (const product of store.products) {
      expect(product.name).toBeTruthy()
      expect(product.description).toBeTruthy()
      expect(product.image).toMatch(/^\/stores\/demo\//)
      expect(product.imageAlt).toBeTruthy()
    }
  })

  it('marks the demo store as sample content, not a real business claim', () => {
    const store = getStoreBySlug('demo')
    expect(store.isSample).toBe(true)
    expect(store.sampleNotice).toContain('サンプル')
  })

  it('returns null for unknown slugs (never substitutes another store)', () => {
    expect(getStoreBySlug('no-such-shop')).toBe(null)
    expect(getStoreBySlug('DEMO')).toBe(null)
  })

  it('returns null for missing or blank slugs', () => {
    expect(getStoreBySlug(null)).toBe(null)
    expect(getStoreBySlug(undefined)).toBe(null)
    expect(getStoreBySlug('')).toBe(null)
  })

  it('is not confused by Object.prototype property names', () => {
    expect(getStoreBySlug('__proto__')).toBe(null)
    expect(getStoreBySlug('constructor')).toBe(null)
    expect(getStoreBySlug('toString')).toBe(null)
  })
})
