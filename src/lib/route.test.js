import { describe, it, expect } from 'vitest'
import { CUSTOMIZE_PATH, DEFAULT_PATH, resolveRoute } from './route.js'

describe('resolveRoute', () => {
  it('serves the default page at /default without redirecting', () => {
    expect(resolveRoute('/default')).toEqual({ mode: 'default', redirect: null })
  })

  it('serves the customize page at /customize without redirecting', () => {
    expect(resolveRoute('/customize')).toEqual({ mode: 'customize', redirect: null })
  })

  it('redirects the root path to /default', () => {
    expect(resolveRoute('/')).toEqual({ mode: 'default', redirect: DEFAULT_PATH })
  })

  it('redirects unknown paths to /default', () => {
    expect(resolveRoute('/nope')).toEqual({ mode: 'default', redirect: DEFAULT_PATH })
    expect(resolveRoute('/customize/extra')).toEqual({
      mode: 'default',
      redirect: DEFAULT_PATH,
    })
  })

  it('normalizes trailing slashes onto the canonical path', () => {
    expect(resolveRoute('/customize/')).toEqual({
      mode: 'customize',
      redirect: CUSTOMIZE_PATH,
    })
    expect(resolveRoute('/default/')).toEqual({ mode: 'default', redirect: DEFAULT_PATH })
  })

  it('treats empty or missing paths as the root', () => {
    expect(resolveRoute('')).toEqual({ mode: 'default', redirect: DEFAULT_PATH })
    expect(resolveRoute(undefined)).toEqual({ mode: 'default', redirect: DEFAULT_PATH })
  })
})
