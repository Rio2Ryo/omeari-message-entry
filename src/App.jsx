import { useEffect, useState } from 'react'
import MessagePage from './pages/MessagePage.jsx'
import { resolveRoute } from './lib/route.js'

/** History-based two-route shell: /default and /customize share MessagePage. */
export default function App() {
  const [path, setPath] = useState(() => window.location.pathname)

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const { mode, redirect } = resolveRoute(path)

  // 不明なパスや / は URL を /default に置き換える（履歴は汚さない）
  useEffect(() => {
    if (redirect) {
      window.history.replaceState(null, '', redirect)
      setPath(redirect)
    }
  }, [redirect])

  const navigate = (to) => {
    if (to === path) return
    window.history.pushState(null, '', to)
    setPath(to)
    window.scrollTo(0, 0)
  }

  return <MessagePage mode={mode} onNavigate={navigate} />
}
