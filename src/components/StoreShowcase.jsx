/**
 * /customize 専用の店舗紹介コーナー。表示内容はすべて src/data/stores.js の
 * データ（読み取り専用）で、編集UIは持たない。store が null のとき（?store
 * なし・未知のスラッグ）はコンパクトなお知らせだけを出す。
 *
 * 商品写真は実写が届くまで image: null。その間は img を出さず、撮影後の
 * 差し替えスペースを明示する空のフォトフレーム（4:3）を表示する。
 */
export default function StoreShowcase({ store }) {
  if (!store) {
    return (
      <section className="panel store-panel store-missing" aria-label="お店の情報">
        <p className="store-missing-text" role="status">
          お店の情報を読み込めませんでした。
          <br />
          <small>下のメッセージ作成はそのまま使えます。</small>
        </p>
      </section>
    )
  }

  return (
    <section className="panel store-panel" aria-labelledby="store-title">
      <p className="store-tagline">{store.tagline}</p>
      <h2 id="store-title" className="panel-title store-name">
        <span className="title-tag">SHOP</span>
        {store.name}
      </h2>
      <p className="store-intro">{store.intro}</p>

      <h3 className="store-products-title">
        <span className="title-tag title-tag-alt">PICK UP</span>おすすめ商品
      </h3>
      <p className="store-products-swipe-hint" aria-hidden="true">
        横にスワイプして商品を見る
      </p>
      <ul
        className="store-products store-products-rail"
        aria-label="おすすめ商品の一覧（横にスクロールできます）"
      >
        {store.products.map((product) => (
          <li key={product.name} className="store-product">
            {product.image ? (
              <div className="store-product-photo">
                <img
                  className="store-product-img"
                  src={product.image}
                  alt={product.imageAlt || `${product.name}の商品写真`}
                  loading="lazy"
                />
              </div>
            ) : (
              <div className="store-product-photo store-product-photo-empty">
                <span className="store-product-photo-label">商品写真</span>
              </div>
            )}
            <div className="store-product-body">
              <p className="store-product-name">{product.name}</p>
              <p className="store-product-desc">{product.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
