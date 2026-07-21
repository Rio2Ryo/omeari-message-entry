import { useEffect, useState } from 'react'
import MessagePage from './pages/MessagePage.jsx'
import { resolveRoute } from './lib/route.js'
import { getStoreBySlug } from './data/stores.js'

/**
 * History-based two-route shell: /default and /customize share MessagePage.
 * There is no in-page navigation — the variant (and its store, via
 * /customize?store=<slug>) is selected purely by the URL.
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

  const store = mode === 'customize' ? getStoreBySlug(storeSlug) : null

  return <MessagePage mode={mode} store={store} />
}
