import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import ShachimonakaPage from './ShachimonakaPage.jsx'
import { PAGE_TITLE } from '../shachimonaka/meta.js'
import { renderCouponCard } from '../shachimonaka/components/coupon-card.js'
import { renderProductCard } from '../shachimonaka/components/product-card.js'
import coupons from '../shachimonaka/data/coupons.json'
import couponMappings from '../shachimonaka/data/coupon_mappings.json'
import products from '../shachimonaka/data/products.json'

/** public/ 配下のローカルアセットの絶対パス */
const publicPath = (p) => fileURLToPath(new URL('../../public' + p, import.meta.url))

describe('ShachimonakaPage（オリジナルサイトと同じ内容）', () => {
  const html = renderToStaticMarkup(<ShachimonakaPage />)

  it('renders the brand header pairing 鯱もなか本店 × 渋谷愛ビジョン', () => {
    expect(html).toContain('元祖 鯱もなか本店（創業 明治四十年）')
    expect(html).toContain('/images/logo.png')
    expect(html).toContain('/shibuya_ai_vision_logo.png')
    expect(html).toContain('brand-header__cross')
  })

  it('renders the coupon section header with the canonical subtitle', () => {
    expect(html).toContain('『渋谷愛ビジョンおめあり祭23時』・')
    expect(html).toContain('特別クーポンサイト')
    expect(html).toContain('coupon-grid')
  })

  it('renders the canonical hero section', () => {
    expect(html).toContain('名古屋銘菓 ─ 創業 明治四十年')
    expect(html).toContain('元祖 鯱もなか本店')
    expect(html).toContain('創業明治四十年から守り続ける伝統と味。')
    expect(html).toContain('創業から変わらない名古屋の銘菓を全国へ。')
    expect(html).toContain('渋谷愛ビジョン 特別コラボレーション')
    expect(html).toContain('https://shachimonaka.com/')
    expect(html).toContain('公式オンラインショップへ')
    expect(html).toContain('/images/hero.jpg')
    expect(html).toContain('/images/hero-sp.jpg')
  })

  it('renders the products section title and footer', () => {
    expect(html).toContain('おすすめ商品')
    expect(html).toContain('RECOMMENDED')
    expect(html).toContain('© 2026 Shibuya Ai Vision. All rights reserved.')
  })

  it('does not render the message-entry UI', () => {
    expect(html).not.toContain('メッセージボード')
    expect(html).not.toContain('<textarea')
    expect(html).not.toContain('<input')
  })

  it('uses the canonical document title', () => {
    expect(PAGE_TITLE).toBe('元祖 鯱もなか本店 × 渋谷愛ビジョン｜特別クーポンサイト')
  })
})

describe('coupon data & card（クーポン内容がオリジナルと一致）', () => {
  it('maps the canonical id xwGd4Y9U to its coupon code', () => {
    expect(couponMappings['xwGd4Y9U']).toBe('23b10403106')
  })

  it('renders the full coupon card with canonical copy, video, details and steps', () => {
    const code = couponMappings['xwGd4Y9U']
    const card = renderCouponCard({ ...coupons[0], code })

    expect(card).toContain('『渋谷愛ビジョンおめあり祭23時』特別クーポン発行！')
    expect(card).toContain('渋谷愛ビジョンとは！？')
    expect(card).toContain(
      '『渋谷愛ビジョンおめあり祭23時』／実際に放映された映像をご確認ください',
    )
    expect(card).toContain('/videos/omeari-23-screen-recording.mp4')
    expect(card).toContain('/videos/omeari-23-screen-recording.webm')
    expect(card).toContain('https://www.youtube.com/channel/UCfvMaqBPqsHXSbmmKzpDvow')
    expect(card).toContain('『渋谷愛ビジョンおめあり祭23時』の詳細について！')
    expect(card).toContain('放映時間／毎日23：00～23：05')
    expect(card).toContain('※渋谷愛ビジョンおめあり祭23時のアーカイブはございません。')
    expect(card).toContain('23b10403106')
    expect(card).toContain('コードをコピー')
    expect(card).toContain('ご利用手順')
    expect(card).toContain('クーポンをコピーして「投稿サイト」をクリック')
    expect(card).toContain('https://ec.saivision.jp/reserve_schedule_light')
    expect(card).toContain('投稿サイトへ')
    expect(card).toContain('素敵な愛メッセージを投稿してくださいね。')
  })
})

describe('products data & card（商品がオリジナルと一致）', () => {
  it('has the three canonical products', () => {
    expect(products.map((p) => p.name)).toEqual([
      '鯱もなかくずバー 夏色8本セット【冷凍便】',
      '◆元祖 鯱もなか◇',
      '◆元祖 鯱もなか◇（シナモン＋通常セット）',
    ])
  })

  it('renders each product card with local image and shop link', () => {
    for (const product of products) {
      const card = renderProductCard(product)
      expect(card).toContain(product.name)
      expect(card).toContain(product.image)
      expect(card).toContain(product.url)
      expect(card).toContain('商品を見る')
    }
  })
})

describe('local assets（ホットリンクではなくコピー済み）', () => {
  const assets = [
    '/images/logo.png',
    '/images/hero.jpg',
    '/images/hero-sp.jpg',
    '/videos/omeari-23-screen-recording.mp4',
    '/videos/omeari-23-screen-recording.webm',
    '/shibuya_ai_vision_logo.png',
    ...products.map((p) => p.image),
  ]

  it.each(assets)('%s exists in public/', (asset) => {
    expect(existsSync(publicPath(asset))).toBe(true)
  })
})
