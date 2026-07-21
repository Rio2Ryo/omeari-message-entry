import { COLS, countGraphemes, toGraphemes } from '../lib/message.js'

/** Street-vision style live preview of the 8x5 message. */
export default function VisionPreview({ rows }) {
  const isEmpty = countGraphemes(rows) === 0
  return (
    <section className="panel preview-panel" aria-label="街頭ビジョン風プレビュー">
      <h2 className="panel-title">
        <span className="title-tag">PREVIEW</span>ビジョンで見ると…
      </h2>
      <div className="vision">
        <div className="vision-top">
          <img
            src="/shibuya_ai_vision_logo.png"
            alt="渋谷愛ビジョン"
            className="vision-logo"
          />
          <span className="vision-live">
            <span className="live-dot" aria-hidden="true" />
            LIVE 23:00
          </span>
        </div>
        <div className="vision-screen">
          <p className="vision-ticker" aria-hidden="true">
            SHIBUYA AI VISION ★ 毎日23:00〜23:05 ON AIR ★ YouTubeライブ配信中 ★
          </p>
          <div className="vision-body">
            {rows.map((row, r) => {
              const gs = toGraphemes(row)
              return (
                <div key={r} className="vision-line">
                  {Array.from({ length: COLS }, (_, i) => (
                    <span key={i} className="vision-char">
                      {gs[i] ?? ''}
                    </span>
                  ))}
                </div>
              )
            })}
            {isEmpty && (
              <p className="vision-placeholder">
                ここにあなたの
                <br />
                メッセージが流れます
              </p>
            )}
          </div>
        </div>
        <p className="vision-note">※放映イメージ（1枠 約20秒）</p>
      </div>
    </section>
  )
}
