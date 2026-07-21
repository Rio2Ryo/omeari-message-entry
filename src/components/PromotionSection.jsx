import { useState } from 'react'
import {
  emptyPromotion,
  isImageFile,
  isPromotionEmpty,
  validateShopUrl,
} from '../lib/promotion.js'

const NAME_MAX = 20
const CATCH_MAX = 30
const DESC_MAX = 200

/**
 * /customize 専用の「お店のPR」ビルダー。入力はすべてこのブラウザ内だけで
 * 完結し、どこにも送信しない（画像も DataURL としてメモリ上に持つだけ）。
 */
export default function PromotionSection() {
  const [promo, setPromo] = useState(emptyPromotion)
  const [image, setImage] = useState(null) // { url, name }
  const [imageError, setImageError] = useState('')

  const setField = (key) => (e) =>
    setPromo((p) => ({ ...p, [key]: e.target.value }))

  const urlCheck = validateShopUrl(promo.url)
  const urlInvalid = urlCheck.status === 'invalid'
  const cardEmpty = isPromotionEmpty(promo) && !image

  const handleFile = (e) => {
    const file = e.target.files && e.target.files[0]
    e.target.value = '' // 同じファイルの選び直しを可能にする
    if (!file) return
    if (!isImageFile(file)) {
      setImageError('画像ファイル（JPG・PNG など）を選んでください。')
      return
    }
    setImageError('')
    const reader = new FileReader()
    reader.onload = () => setImage({ url: reader.result, name: file.name })
    reader.readAsDataURL(file)
  }

  const removeImage = () => {
    setImage(null)
    setImageError('')
  }

  const resetAll = () => {
    setPromo(emptyPromotion())
    removeImage()
  }

  return (
    <section id="promo" className="panel promo-panel" aria-labelledby="promo-title">
      <h2 id="promo-title" className="panel-title">
        <span className="title-tag title-tag-alt">SHOP PR</span>お店のPRをつくろう
      </h2>
      <p className="editor-hint">
        あなたのお店の宣伝カードを作れる、CUSTOMIZEページだけの特別コーナー。
        下のフォームに入力すると、そのままPRカードに反映されます。
      </p>
      <p className="promo-privacy" role="note">
        ※入力した内容や画像はこのブラウザの中だけで使われます。どこにもアップロード・送信されません。
      </p>

      <div className="promo-field">
        <label className="promo-label" htmlFor="promo-name">
          お店の名前 <small>（{NAME_MAX}文字まで）</small>
        </label>
        <input
          id="promo-name"
          className="promo-input"
          type="text"
          maxLength={NAME_MAX}
          value={promo.shopName}
          onChange={setField('shopName')}
          placeholder="例：喫茶ハチ公"
          autoComplete="organization"
        />
      </div>

      <div className="promo-field">
        <label className="promo-label" htmlFor="promo-catch">
          キャッチコピー <small>（{CATCH_MAX}文字まで）</small>
        </label>
        <input
          id="promo-catch"
          className="promo-input"
          type="text"
          maxLength={CATCH_MAX}
          value={promo.catchphrase}
          onChange={setField('catchphrase')}
          placeholder="例：渋谷でいちばん、あったかい一杯。"
        />
      </div>

      <div className="promo-field">
        <label className="promo-label" htmlFor="promo-desc">
          PR文 <small>（{DESC_MAX}文字まで）</small>
        </label>
        <textarea
          id="promo-desc"
          className="promo-textarea"
          rows={4}
          maxLength={DESC_MAX}
          value={promo.description}
          onChange={setField('description')}
          placeholder="お店のおすすめポイントや営業時間などを自由にどうぞ。"
        />
      </div>

      <div className="promo-field">
        <label className="promo-label" htmlFor="promo-url">
          お店のURL <small>（任意）</small>
        </label>
        <input
          id="promo-url"
          className={'promo-input' + (urlInvalid ? ' is-invalid' : '')}
          type="url"
          inputMode="url"
          value={promo.url}
          onChange={setField('url')}
          placeholder="例：https://example.com"
          aria-invalid={urlInvalid || undefined}
          aria-describedby="promo-url-help"
        />
        <p id="promo-url-help" className="promo-error" aria-live="polite">
          {urlInvalid
            ? 'http:// または https:// で始まるURLを入力してください。'
            : ''}
        </p>
      </div>

      <div className="promo-field">
        <label className="promo-label" htmlFor="promo-image">
          お店の画像 <small>（任意・端末内の画像を選択）</small>
        </label>
        <input
          id="promo-image"
          className="promo-file"
          type="file"
          accept="image/*"
          onChange={handleFile}
        />
        {imageError && (
          <p className="promo-error" role="alert">
            {imageError}
          </p>
        )}
        {image && (
          <div className="promo-image-row">
            <img className="promo-thumb" src={image.url} alt={`選択中の画像：${image.name}`} />
            <button type="button" className="btn" onClick={removeImage}>
              画像を削除
            </button>
          </div>
        )}
      </div>

      <h3 className="promo-preview-title">
        <span className="title-tag">PREVIEW</span>PRカードはこんな感じ
      </h3>
      <div className="promo-card" aria-label="お店のPRカード プレビュー">
        {cardEmpty ? (
          <p className="promo-card-placeholder">
            フォームに入力すると
            <br />
            ここにお店のPRカードができます
          </p>
        ) : (
          <>
            {image && (
              <img
                className="promo-card-img"
                src={image.url}
                alt={promo.shopName ? `${promo.shopName}の画像` : 'お店の画像'}
              />
            )}
            <div className="promo-card-body">
              <p className={'promo-card-catch' + (promo.catchphrase ? '' : ' is-empty')}>
                {promo.catchphrase || 'キャッチコピーが入ります'}
              </p>
              <p className={'promo-card-name' + (promo.shopName ? '' : ' is-empty')}>
                {promo.shopName || 'お店の名前'}
              </p>
              <p className={'promo-card-desc' + (promo.description ? '' : ' is-empty')}>
                {promo.description || 'PR文が入ります'}
              </p>
              {urlCheck.status === 'valid' && (
                <a
                  className="promo-card-link"
                  href={urlCheck.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  お店のサイトを見る
                </a>
              )}
            </div>
          </>
        )}
      </div>

      <div className="btn-row">
        <button
          type="button"
          className="btn"
          disabled={cardEmpty}
          onClick={resetAll}
        >
          PRをぜんぶ消す
        </button>
      </div>
    </section>
  )
}
