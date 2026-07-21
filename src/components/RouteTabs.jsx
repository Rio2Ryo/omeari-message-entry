import { CUSTOMIZE_PATH, DEFAULT_PATH } from '../lib/route.js'

const TABS = [
  { path: DEFAULT_PATH, mode: 'default', tag: 'DEFAULT', label: 'メッセージだけ' },
  { path: CUSTOMIZE_PATH, mode: 'customize', tag: 'CUSTOMIZE', label: 'お店のPR付き' },
]

/** Manga-tab navigation between the default page and the customize page. */
export default function RouteTabs({ mode, onNavigate }) {
  return (
    <nav className="route-tabs" aria-label="ページ切り替え">
      {TABS.map((tab) => {
        const active = tab.mode === mode
        return (
          <a
            key={tab.path}
            href={tab.path}
            className={'route-tab' + (active ? ' is-active' : '')}
            aria-current={active ? 'page' : undefined}
            onClick={(e) => {
              // 修飾キー付きクリックはブラウザ標準の挙動（新規タブ等）に任せる
              if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
                return
              }
              e.preventDefault()
              onNavigate(tab.path)
            }}
          >
            <span className="route-tab-tag">{tab.tag}</span>
            <span className="route-tab-label">{tab.label}</span>
          </a>
        )
      })}
    </nav>
  )
}
