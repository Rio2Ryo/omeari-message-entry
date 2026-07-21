import { useEffect } from 'react'
import './../shachimonaka/styles/index.css'
import {
  renderCouponCard,
  setupCopyHandlers,
} from '../shachimonaka/components/coupon-card.js'
import { renderProducts } from '../shachimonaka/components/product-card.js'
import coupons from '../shachimonaka/data/coupons.json'
import couponMappings from '../shachimonaka/data/coupon_mappings.json'
import products from '../shachimonaka/data/products.json'
import { PAGE_TITLE } from '../shachimonaka/meta.js'

/**
 * 元祖 鯱もなか本店 × 渋谷愛ビジョンの特別クーポンページ。
 * shachimonaka-arigatou-fes サイトをそのまま /customize?store=shachimonaka に
 * 移植したもの。クーポン・商品はオリジナルと同じ HTML 文字列生成器
 * （coupon-card.js / product-card.js）で useEffect からグリッドへ描画する。
 * クーポン ID は現在の URL の ?id=（無ければ先頭のマッピング）を使う。
 */
export default function ShachimonakaPage() {
  useEffect(() => {
    document.title = PAGE_TITLE
    renderProducts(document.getElementById('products-grid'), products)
    renderCoupons()
    setupToast()
  }, [])

  return (
    <>
      <div className="bg-washi" aria-hidden="true"></div>

      <div className="page-container">
        <header className="brand-header">
          <p className="brand-header__pair">
            <img
              src="/images/logo.png"
              alt="元祖 鯱もなか本店（創業 明治四十年）"
              className="brand-header__logo brand-header__logo--shachi"
            />
            <span className="brand-header__cross" aria-hidden="true">
              ×
            </span>
            <img
              src="/shibuya_ai_vision_logo.png"
              alt="渋谷愛ビジョン"
              className="brand-header__logo brand-header__logo--shibuya"
            />
          </p>
        </header>

        <main className="page-main">
          {/* Coupon */}
          <section className="coupon-section" aria-labelledby="coupon-section-title">
            <header className="site-header">
              <h2 id="coupon-section-title" className="site-header__title">
                <img
                  src="/shibuya_ai_vision_logo.png"
                  alt="渋谷愛ビジョン"
                  className="header-logo"
                />
              </h2>
              <p className="site-header__subtitle">
                <span className="site-header__subtitle-main">
                  『渋谷愛ビジョンおめあり祭23時』・
                </span>
                <span className="site-header__subtitle-break">特別クーポンサイト</span>
              </p>
            </header>

            <div id="coupon-grid" className="coupon-grid" aria-label="クーポン一覧"></div>
          </section>

          {/* Hero */}
          <section className="hero" aria-labelledby="hero-title">
            <div className="hero__visual">
              <picture>
                <source media="(max-width: 640px)" srcSet="/images/hero-sp.jpg" />
                <img
                  src="/images/hero.jpg"
                  alt="緑茶と共に並ぶ鯱の形の最中。あんが覗く元祖鯱もなかと名古屋城の意匠"
                  className="hero__image"
                  fetchPriority="high"
                />
              </picture>
            </div>
            <div className="hero__body">
              <p className="hero__eyebrow">名古屋銘菓 ─ 創業 明治四十年</p>
              <h1 id="hero-title" className="hero__title">
                元祖 鯱もなか本店
              </h1>
              <p className="hero__lead">
                創業明治四十年から守り続ける伝統と味。
                <br />
                創業から変わらない名古屋の銘菓を全国へ。
              </p>
              <p className="hero__collab">
                <span className="hero__collab-line" aria-hidden="true"></span>
                <span>渋谷愛ビジョン 特別コラボレーション</span>
                <span className="hero__collab-line" aria-hidden="true"></span>
              </p>
              <a
                href="https://shachimonaka.com/"
                className="btn-outline"
                target="_blank"
                rel="noopener noreferrer"
              >
                公式オンラインショップへ
                <span className="btn-outline__icon" aria-hidden="true">
                  →
                </span>
              </a>
            </div>
          </section>

          {/* Products */}
          <section className="products" aria-labelledby="products-title">
            <h2 id="products-title" className="section-title">
              <span className="section-title__ja">おすすめ商品</span>
              <span className="section-title__en">RECOMMENDED</span>
            </h2>
            <div id="products-grid" className="products__grid"></div>
          </section>
        </main>

        <footer className="site-footer">
          <div className="site-footer__brands">
            <a
              href="https://shachimonaka.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="site-footer__brand-link"
            >
              <img
                src="/images/logo.png"
                alt="元祖 鯱もなか本店"
                className="footer-logo footer-logo--shachi"
              />
            </a>
            <span className="site-footer__cross" aria-hidden="true">
              ×
            </span>
            <img
              src="/shibuya_ai_vision_logo.png"
              alt="Shibuya Ai Vision"
              className="footer-logo footer-logo--shibuya"
            />
          </div>
          <p>&copy; 2026 Shibuya Ai Vision. All rights reserved.</p>
        </footer>
      </div>
    </>
  )
}

// ── 以下はオリジナルの src/main.js と同じクーポン描画・トーストのロジック ──

async function renderCoupons() {
  const grid = document.getElementById('coupon-grid')
  if (!grid) return

  // URLパラメータからIDを取得。指定が無ければ先頭のクーポンを表示する。
  const urlParams = new URLSearchParams(window.location.search)
  const idParam = urlParams.get('id') || Object.keys(couponMappings)[0]

  const code = await resolveCouponCode(idParam)
  if (code) {
    renderCouponList(grid, code)
    return
  }

  // APIエラーやコード取得失敗時はエラー表示
  renderError(grid, 'クーポンが無効です', 'URLが間違っているか、有効期限切れの可能性があります')
}

async function resolveCouponCode(id) {
  if (!id) return null

  try {
    const response = await fetch(`/api/coupon?id=${encodeURIComponent(id)}`)
    if (response.ok) {
      const data = await response.json()
      if (data.code) return data.code
    }
  } catch (error) {
    console.error('Failed to fetch coupon code:', error)
  }

  // API が無い環境では、静的マッピングでフォールバックする。
  return couponMappings[id] || null
}

function renderCouponList(grid, code) {
  const displayCoupons = coupons.map((coupon) => ({ ...coupon, code }))
  grid.innerHTML = displayCoupons.map(renderCouponCard).join('')

  setupCopyHandlers(grid, (copiedCode) => {
    showToast(`クーポンコード「${copiedCode}」をコピーしました`)
  })
  setupAutoplayVideos(grid)
}

function setupAutoplayVideos(container) {
  const videos = container.querySelectorAll('video[autoplay]')
  videos.forEach((video) => {
    video.muted = true
    video.loop = true
    video.controls = false
    video.playsInline = true

    const playVideo = () => {
      video.play().catch(() => {
        // ブラウザ側で一時的に再生開始が保留されても、操作UIは出さない。
      })
    }

    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
      playVideo()
    } else {
      video.addEventListener('loadedmetadata', playVideo, { once: true })
    }
  })
}

function renderError(container, message, submessage) {
  container.innerHTML = `
        <div class="coupon-error">
            <p class="coupon-error__message">${message}</p>
            <p class="coupon-error__submessage">${submessage}</p>
        </div>
    `
}

let toastTimer = null

function setupToast() {
  if (!document.getElementById('toast')) {
    const toast = document.createElement('div')
    toast.id = 'toast'
    toast.className = 'toast'
    toast.setAttribute('role', 'status')
    toast.setAttribute('aria-live', 'polite')
    document.body.appendChild(toast)
  }
}

function showToast(message) {
  const toast = document.getElementById('toast')
  if (!toast) return
  if (toastTimer) clearTimeout(toastTimer)
  toast.textContent = message
  toast.classList.add('toast--visible')
  toastTimer = setTimeout(() => {
    toast.classList.remove('toast--visible')
  }, 2500)
}
