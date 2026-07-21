import { describe, it, expect } from 'vitest'
import { getStoreBySlug } from './stores.js'

describe('getStoreBySlug', () => {
  it('returns the shachimonaka store with showcase fields', () => {
    const store = getStoreBySlug('shachimonaka')
    expect(store).not.toBe(null)
    expect(store.slug).toBe('shachimonaka')
    expect(store.name).toBe('元祖 鯱もなか本店')
    expect(store.tagline).toBeTruthy()
    expect(store.intro).toBeTruthy()
  })

  it('lists exactly the three official products, in order', () => {
    const store = getStoreBySlug('shachimonaka')
    expect(store.products).toHaveLength(3)
    expect(store.products.map((p) => p.name)).toEqual([
      '鯱もなかくずバー 夏色8本セット【冷凍便】',
      '元祖 鯱もなか',
      '元祖 鯱もなか（シナモン＋通常セット）',
    ])
    for (const product of store.products) {
      expect(product.description).toBeTruthy()
    }
  })

  it('keeps product images blank until real photographs are supplied', () => {
    const store = getStoreBySlug('shachimonaka')
    for (const product of store.products) {
      expect(product.image ?? null).toBe(null)
    }
  })

  it('is a real store configuration with no sample markers', () => {
    const store = getStoreBySlug('shachimonaka')
    expect(store.isSample).toBeUndefined()
    expect(store.sampleNotice).toBeUndefined()
  })

  it('no longer registers the fictional demo store', () => {
    expect(getStoreBySlug('demo')).toBe(null)
  })

  it('returns null for unknown slugs (never substitutes another store)', () => {
    expect(getStoreBySlug('no-such-shop')).toBe(null)
    expect(getStoreBySlug('SHACHIMONAKA')).toBe(null)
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
