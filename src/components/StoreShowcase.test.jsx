import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import StoreShowcase from './StoreShowcase.jsx'
import { getStoreBySlug } from '../data/stores.js'

describe('StoreShowcase', () => {
  it('renders name, tagline, intro, and every product', () => {
    const store = getStoreBySlug('shachimonaka')
    const html = renderToStaticMarkup(<StoreShowcase store={store} />)
    expect(html).toContain(store.name)
    expect(html).toContain(store.tagline)
    expect(html).toContain(store.intro)
    expect(html).toContain('おすすめ商品')
    for (const product of store.products) {
      expect(html).toContain(product.name)
      expect(html).toContain(product.description)
    }
  })

  it('renders a blank photo frame (no img) for products without an image', () => {
    const store = getStoreBySlug('shachimonaka')
    const html = renderToStaticMarkup(<StoreShowcase store={store} />)
    expect(html).not.toContain('<img')
    const frames = html.match(/store-product-photo-empty/g) ?? []
    expect(frames).toHaveLength(store.products.length)
    expect(html).toContain('商品写真')
  })

  it('renders products in a horizontal swipe rail with a visible cue', () => {
    const store = getStoreBySlug('shachimonaka')
    const html = renderToStaticMarkup(<StoreShowcase store={store} />)
    // the rail itself is the scroll container, labeled for assistive tech
    expect(html).toMatch(
      /<ul[^>]*class="[^"]*store-products-rail[^"]*"[^>]*aria-label="おすすめ商品の一覧（横にスクロールできます）"/,
    )
    // visible cue telling phone users the cards swipe sideways
    expect(html).toContain('横にスワイプして商品を見る')
  })

  it('shows no sample/fictional notice for the real store', () => {
    const store = getStoreBySlug('shachimonaka')
    const html = renderToStaticMarkup(<StoreShowcase store={store} />)
    expect(html).not.toContain('サンプル')
    expect(html).not.toContain('実在しません')
  })

  it('renders a real img with alt text and no blank frame once an image URL exists', () => {
    const store = {
      slug: 'shachimonaka',
      name: '元祖 鯱もなか本店',
      tagline: 'タグライン',
      intro: '紹介文',
      products: [
        {
          name: '元祖 鯱もなか',
          description: '説明',
          image: '/stores/shachimonaka/monaka.jpg',
          imageAlt: '元祖 鯱もなかの商品写真',
        },
      ],
    }
    const html = renderToStaticMarkup(<StoreShowcase store={store} />)
    expect(html).toContain('<img')
    expect(html).toContain('/stores/shachimonaka/monaka.jpg')
    expect(html).toContain('元祖 鯱もなかの商品写真')
    expect(html).not.toContain('store-product-photo-empty')
  })

  it('shows a compact notice (no store data) when the store is missing', () => {
    const html = renderToStaticMarkup(<StoreShowcase store={null} />)
    expect(html).toContain('お店の情報を読み込めませんでした')
    expect(html).not.toContain('鯱もなか')
    expect(html).not.toContain('おすすめ商品')
  })

  it('never renders editing UI', () => {
    const store = getStoreBySlug('shachimonaka')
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
