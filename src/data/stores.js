/**
 * Store registry for the /customize showcase. Each store is looked up by the
 * `?store=<slug>` query argument — exact match only, unknown slugs return
 * null and the page shows a "not found" notice instead of another store.
 *
 * shachimonaka: 元祖 鯱もなか本店（名古屋）。
 * Source for names/descriptions: https://shachimonaka.com/ (official site,
 * checked 2026-07-21). Copy is a concise, faithful summary — no prices, no
 * added claims. `image` stays null until the shop provides real product
 * photographs; StoreShowcase renders a reserved blank photo frame meanwhile.
 */
const STORES = new Map([
  [
    'shachimonaka',
    {
      slug: 'shachimonaka',
      name: '元祖 鯱もなか本店',
      tagline: '大正10年（1921年）から続く名古屋銘菓',
      intro:
        '名古屋城の金鯱をかたどった「鯱もなか」の本店です。' +
        '香ばしい純もち米の皮と、丁寧に炊き上げたあんの組み合わせを守り続けています。',
      products: [
        {
          // https://shachimonaka.com/products/kuzubar2026
          name: '鯱もなかくずバー 夏色8本セット【冷凍便】',
          description:
            '名古屋城の金鯱をかたどった、彩り豊かな夏の冷菓。' +
            '凍ったままはシャリッと、とけるにつれてもちもちへと食感が変わります。',
          image: null,
        },
        {
          // https://shachimonaka.com/products/shachimonaka
          name: '元祖 鯱もなか',
          description:
            '大正10年（1921年）に生まれた名古屋の銘菓。' +
            '香ばしい純もち米の皮で、丁寧に炊き上げた粒あんを包みました。',
          image: null,
        },
        {
          // https://shachimonaka.com/products/cinnamonset
          name: '元祖 鯱もなか（シナモン＋通常セット）',
          description:
            'シナモン5個と通常5個を詰め合わせた10個入りのセットです。',
          image: null,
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
