import { Suspense, lazy, useEffect, useState } from 'react'
import { resolveRoute } from './lib/route.js'
import { getStoreBySlug } from './data/stores.js'
import { SHACHIMONAKA_SLUG } from './shachimonaka/meta.js'

// 各ページは自分専用のグローバル CSS を持つため、必ず遅延読み込みにして
// 表示しないページのスタイルシートが混ざらないようにする。
const MessagePage = lazy(() => import('./pages/MessagePage.jsx'))
const ShachimonakaPage = lazy(() => import('./pages/ShachimonakaPage.jsx'))

/**
 * History-based two-route shell: /default and /customize share MessagePage.
 * There is no in-page navigation — the variant (and its store, via
 * /customize?store=<slug>) is selected purely by the URL.
 * /customize?store=shachimonaka だけは、メッセージ入力ページではなく
 * 元祖 鯱もなか本店の特別クーポンサイト（ShachimonakaPage）をそのまま表示する。
 */
export default function App() {
  const [location, setLocation] = useState(() => ({
    path: window.location.pathname,
    search: window.location.search,
  }))

  useEffect(() => {
    const onPop = () =>
      setLocation({ path: window.location.pathname, search: window.location.search })
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const { mode, redirect, storeSlug } = resolveRoute(location.path, location.search)

  // 不明なパスや / は URL を /default に置き換える（履歴は汚さない）。
  // /customize/ の正規化ではクエリ（?store=…）を保持する。
  useEffect(() => {
    if (redirect) {
      const search = redirect === '/customize' ? window.location.search : ''
      window.history.replaceState(null, '', redirect + search)
      setLocation({ path: redirect, search })
    }
  }, [redirect])

  if (mode === 'customize' && storeSlug === SHACHIMONAKA_SLUG) {
    return (
      <Suspense fallback={null}>
        <ShachimonakaPage />
      </Suspense>
    )
  }

  const store = mode === 'customize' ? getStoreBySlug(storeSlug) : null

  return (
    <Suspense fallback={null}>
      <MessagePage mode={mode} store={store} />
    </Suspense>
  )
}
