import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import StoreShowcase from './StoreShowcase.jsx'
import { getStoreBySlug } from '../data/stores.js'

describe('StoreShowcase', () => {
  it('renders name, tagline, intro, sample notice, and every product', () => {
    const store = getStoreBySlug('demo')
    const html = renderToStaticMarkup(<StoreShowcase store={store} />)
    expect(html).toContain(store.name)
    expect(html).toContain(store.tagline)
    expect(html).toContain(store.intro)
    expect(html).toContain('サンプル')
    expect(html).toContain('おすすめ商品')
    for (const product of store.products) {
      expect(html).toContain(product.name)
      expect(html).toContain(product.description)
      expect(html).toContain(product.image)
      expect(html).toContain(product.imageAlt)
    }
  })

  it('shows a compact notice (no store data) when the store is missing', () => {
    const html = renderToStaticMarkup(<StoreShowcase store={null} />)
    expect(html).toContain('お店の情報を読み込めませんでした')
    expect(html).not.toContain('デモ堂')
    expect(html).not.toContain('おすすめ商品')
  })

  it('never renders editing UI', () => {
    const store = getStoreBySlug('demo')
    for (const html of [
      renderToStaticMarkup(<StoreShowcase store={store} />),
      renderToStaticMarkup(<StoreShowcase store={null} />),
    ]) {
      expect(html).not.toContain('<input')
      expect(html).not.toContain('<textarea')
      expect(html).not.toContain('<button')
    }
  })
})
