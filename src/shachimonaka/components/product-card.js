/**
 * Product Card Component
 * おすすめ商品カードのHTML生成
 *
 * products.json のエントリを追加・差し替えるだけで商品を増減できる。
 * video フィールド（{ src, type } の配列）を設定すると画像の代わりに動画を表示する。
 * 未設定（null / 空配列）の場合は動画領域を一切表示しない。
 */

/**
 * 商品カードの HTML を生成する
 * @param {Object} product - 商品データ（products.json の1エントリ）
 * @returns {string} HTML文字列
 */
export function renderProductCard(product) {
  const videoSources = Array.isArray(product.video) ? product.video : [];

  const media = videoSources.length > 0
    ? `
      <video class="product-card__media" autoplay loop muted playsinline preload="metadata"
        aria-label="${product.name}の紹介動画">
        ${videoSources.map(source => `<source src="${source.src}"${source.type ? ` type="${source.type}"` : ''}>`).join('')}
      </video>
    `
    : `<img class="product-card__media" src="${product.image}" alt="${product.imageAlt || product.name}" loading="lazy" width="800" height="800" />`;

  return `
    <article class="product-card">
      <a href="${product.url}" class="product-card__link" target="_blank" rel="noopener noreferrer">
        <div class="product-card__frame">
          ${media}
        </div>
        <h3 class="product-card__name">${product.name}</h3>
        <span class="product-card__cta">商品を見る<span class="product-card__cta-icon" aria-hidden="true">→</span></span>
      </a>
    </article>
  `;
}

/**
 * 商品一覧を描画する
 * @param {HTMLElement} container - 商品グリッドの親要素
 * @param {Array<Object>} products - 商品データ配列
 */
export function renderProducts(container, products) {
  if (!container || !Array.isArray(products) || products.length === 0) return;
  container.innerHTML = products.map(renderProductCard).join('');
}
