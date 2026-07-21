/**
 * Store registry for the /customize showcase. Each store is looked up by the
 * `?store=<slug>` query argument — exact match only, unknown slugs return
 * null and the page shows a "not found" notice instead of another store.
 *
 * NOTE: the "demo" store is fictional sample content for layout verification.
 * It is not a real business and makes no real claims; its images are neutral
 * illustration assets under public/stores/demo/.
 */
const STORES = new Map([
  [
    'demo',
    {
      slug: 'demo',
      isSample: true,
      sampleNotice: 'このお店は表示確認用のサンプルです（実在しません）',
      name: 'サンプル喫茶 デモ堂',
      tagline: 'レイアウト確認用のあったかい一杯',
      intro:
        '渋谷のどこにもない、表示テストのための架空の喫茶店です。' +
        'お店紹介とおすすめ商品がこのように表示されます。',
      products: [
        {
          name: 'サンプルブレンド',
          description: '架空のコーヒーです。商品説明はこの位置に表示されます。',
          image: '/stores/demo/product-coffee.svg',
          imageAlt: '湯気の立つコーヒーカップのイラスト（サンプル画像）',
        },
        {
          name: 'サンプルパンケーキ',
          description: '架空のパンケーキです。複数商品のレイアウト確認用。',
          image: '/stores/demo/product-pancake.svg',
          imageAlt: 'バターがのった3段パンケーキのイラスト（サンプル画像）',
        },
      ],
    },
  ],
])

/** Exact-match store lookup; null for unknown/blank slugs. */
export function getStoreBySlug(slug) {
  if (typeof slug !== 'string' || !slug) return null
  return STORES.get(slug) ?? null
}
