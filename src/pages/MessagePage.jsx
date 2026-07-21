import { useState } from 'react'
// メッセージ入力ページ専用のグローバル CSS。App が遅延読み込みするため、
// 鯱もなかページ表示時にはこのスタイルは読み込まれない。
import '../index.css'
import MessageBoard from '../components/MessageBoard.jsx'
import VisionPreview from '../components/VisionPreview.jsx'
import ConfirmModal from '../components/ConfirmModal.jsx'
import StoreShowcase from '../components/StoreShowcase.jsx'
import { MAX_CHARS, countGraphemes, emptyRows } from '../lib/message.js'

const INFO = [
  { term: '放映時間', desc: '毎日 23:00〜23:05 の5分間、渋谷の街頭ビジョンで放映。' },
  { term: '放映枠', desc: '1日12枠・1枠あたり約20秒。先着順で埋まります。' },
  { term: '予約締切', desc: '放映当日の18:59まで受付。' },
  { term: '文字数', desc: '最大40文字（8文字×5行）。' },
  { term: '配信', desc: '公式YouTubeでライブ配信。アーカイブは残りません。' },
]

/**
 * The one tall manga column shared by both routes. `mode === 'customize'`
 * additionally shows the store showcase (or a not-found notice) between the
 * hero and the message editor; `/default` never shows store content.
 */
export default function MessagePage({ mode, store }) {
  const [rows, setRows] = useState(emptyRows)
  const [consent, setConsent] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [done, setDone] = useState(false)
  const [copied, setCopied] = useState(false)

  const total = Math.min(countGraphemes(rows), MAX_CHARS)
  const canConfirm = total > 0 && consent

  const resetAll = () => {
    setRows(emptyRows())
    setConsent(false)
    setDone(false)
    setCopied(false)
  }

  const handleCopy = async () => {
    const text = rows.join('\n').replace(/\n+$/, '')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      // クリップボードが使えない環境では何もしない
    }
  }

  return (
    <div className="page">
      <a className="skip-link" href="#editor">
        入力フォームへスキップ
      </a>

      <header className="hero">
        <div className="hero-logo panel">
          <img src="/shibuya_ai_vision_logo.png" alt="渋谷愛ビジョン SHIBUYA AI VISION" />
        </div>
        <div className="hero-titles">
          <h1 className="hero-title">
            愛の<em>メッセージ</em>を<br />
            つくろう!!
          </h1>
          <p className="hero-lead">
            大切な人・大好きな人へ「おめでとう」「ありがとう」を届ける、
            渋谷の特別な街頭ビジョン。8文字×5行＝40文字にキモチを込めて。
          </p>
        </div>
        <p className="hero-badge" aria-hidden="true">
          毎日
          <br />
          23:00
          <br />
          ON AIR
        </p>
      </header>

      {mode === 'customize' && <StoreShowcase store={store} />}

      <main className="layout">
        <section id="editor" className="panel editor-panel" aria-label="メッセージ入力">
          {done ? (
            <div className="success" role="status">
              <p className="success-burst" aria-hidden="true">
                かんせい!!
              </p>
              <h2 className="panel-title">メッセージができました</h2>
              <ol className="final-lines">
                {rows.map((row, i) => (
                  <li key={i}>
                    <span className="final-num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className={'final-text' + (row ? '' : ' is-empty')}>
                      {row || '（空白行）'}
                    </span>
                  </li>
                ))}
              </ol>
              <p className="success-note">
                ※このページで行うのはメッセージの作成・確認までです。どこにも送信していません。
              </p>
              <div className="btn-row">
                <button type="button" className="btn btn-primary" onClick={handleCopy}>
                  {copied ? 'コピーしました！' : '内容をコピー'}
                </button>
                <button type="button" className="btn" onClick={() => setDone(false)}>
                  編集にもどる
                </button>
                <button type="button" className="btn" onClick={resetAll}>
                  はじめから
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="editor-head">
                <h2 className="panel-title">
                  <span className="title-tag">MESSAGE</span>メッセージボード
                </h2>
                <p className="counter" aria-live="polite">
                  <strong>{total}</strong>
                  <span aria-hidden="true"> / </span>
                  <span className="counter-max">{MAX_CHARS}文字</span>
                </p>
              </div>
              <p className="editor-hint">
                1マス1文字。ひらがな・カタカナ・漢字・英数・絵文字OK。
                Enterで次の行へ、貼り付けにも対応しています。
              </p>
              <MessageBoard rows={rows} setRows={setRows} />
              <div className="bubble" role="note">
                <p>
                  行のとちゅうに文字を足すと、あふれた分は次の行へするっと流れるよ♪
                </p>
              </div>
              <div className="consent">
                <label className="consent-label">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                  />
                  <span>
                    誹謗中傷・悪意のある内容を含んでいません
                    <small>（該当するメッセージは放映できません）</small>
                  </span>
                </label>
              </div>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-primary btn-big"
                  disabled={!canConfirm}
                  onClick={() => setModalOpen(true)}
                >
                  内容を確認する
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={total === 0}
                  onClick={() => setRows(emptyRows())}
                >
                  ぜんぶ消す
                </button>
              </div>
              {!canConfirm && (
                <p className="btn-help">
                  {total === 0
                    ? 'メッセージを入力すると確認へ進めます。'
                    : 'チェックボックスを確認すると進めます。'}
                </p>
              )}
            </>
          )}
        </section>

        <div className="preview-col">
          <VisionPreview rows={rows} />
          <section className="panel info-panel" aria-labelledby="info-title">
            <h2 id="info-title" className="panel-title">
              <span className="title-tag">ABOUT</span>渋谷愛ビジョンとは？
            </h2>
            <dl className="info-list">
              {INFO.map(({ term, desc }) => (
                <div key={term} className="info-item">
                  <dt>{term}</dt>
                  <dd>{desc}</dd>
                </div>
              ))}
            </dl>
            <p className="info-warning">誹謗中傷などのメッセージは放映できません。</p>
          </section>
        </div>
      </main>

      <footer className="footer">
        <p>SHIBUYA AI VISION — 愛のメッセージ入力ページ</p>
      </footer>

      <ConfirmModal
        open={modalOpen}
        rows={rows}
        onClose={() => setModalOpen(false)}
        onConfirm={() => {
          setModalOpen(false)
          setDone(true)
        }}
      />
    </div>
  )
}
