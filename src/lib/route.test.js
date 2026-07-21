import { describe, it, expect } from 'vitest'
import { CUSTOMIZE_PATH, DEFAULT_PATH, extractStoreSlug, resolveRoute } from './route.js'

describe('extractStoreSlug', () => {
  it('returns the store parameter from a search string', () => {
    expect(extractStoreSlug('?store=demo')).toBe('demo')
    expect(extractStoreSlug('?foo=1&store=demo')).toBe('demo')
  })

  it('returns null when the parameter is missing or blank', () => {
    expect(extractStoreSlug('')).toBe(null)
    expect(extractStoreSlug('?')).toBe(null)
    expect(extractStoreSlug('?other=x')).toBe(null)
    expect(extractStoreSlug('?store=')).toBe(null)
    expect(extractStoreSlug('?store=%20%20')).toBe(null)
    expect(extractStoreSlug(undefined)).toBe(null)
    expect(extractStoreSlug(null)).toBe(null)
  })

  it('uses the first value when the parameter repeats', () => {
    expect(extractStoreSlug('?store=demo&store=other')).toBe('demo')
  })

  it('returns the raw slug untouched so lookups stay exact-match', () => {
    expect(extractStoreSlug('?store=DEMO')).toBe('DEMO')
    expect(extractStoreSlug('?store=__proto__')).toBe('__proto__')
  })
})

describe('resolveRoute', () => {
  it('serves the default page at /default without redirecting', () => {
    expect(resolveRoute('/default', '')).toEqual({
      mode: 'default',
      redirect: null,
      storeSlug: null,
    })
  })

  it('serves the customize page at /customize and extracts the store slug', () => {
    expect(resolveRoute('/customize', '?store=demo')).toEqual({
      mode: 'customize',
      redirect: null,
      storeSlug: 'demo',
    })
  })

  it('yields a null slug on /customize without a store argument', () => {
    expect(resolveRoute('/customize', '')).toEqual({
      mode: 'customize',
      redirect: null,
      storeSlug: null,
    })
  })

  it('passes unknown slugs through unchanged (never substitutes a store)', () => {
    expect(resolveRoute('/customize', '?store=no-such-shop')).toEqual({
      mode: 'customize',
      redirect: null,
      storeSlug: 'no-such-shop',
    })
  })

  it('ignores the store argument outside /customize', () => {
    expect(resolveRoute('/default', '?store=demo')).toEqual({
      mode: 'default',
      redirect: null,
      storeSlug: null,
    })
  })

  it('redirects the root path to /default', () => {
    expect(resolveRoute('/', '')).toEqual({
      mode: 'default',
      redirect: DEFAULT_PATH,
      storeSlug: null,
    })
  })

  it('redirects unknown paths to /default', () => {
    expect(resolveRoute('/nope', '')).toEqual({
      mode: 'default',
      redirect: DEFAULT_PATH,
      storeSlug: null,
    })
    expect(resolveRoute('/customize/extra', '?store=demo')).toEqual({
      mode: 'default',
      redirect: DEFAULT_PATH,
      storeSlug: null,
    })
  })

  it('normalizes trailing slashes onto the canonical path, keeping the slug', () => {
    expect(resolveRoute('/customize/', '?store=demo')).toEqual({
      mode: 'customize',
      redirect: CUSTOMIZE_PATH,
      storeSlug: 'demo',
    })
    expect(resolveRoute('/default/', '')).toEqual({
      mode: 'default',
      redirect: DEFAULT_PATH,
      storeSlug: null,
    })
  })

  it('treats empty or missing paths as the root', () => {
    expect(resolveRoute('', '')).toEqual({
      mode: 'default',
      redirect: DEFAULT_PATH,
      storeSlug: null,
    })
    expect(resolveRoute(undefined, undefined)).toEqual({
      mode: 'default',
      redirect: DEFAULT_PATH,
      storeSlug: null,
    })
  })
})
