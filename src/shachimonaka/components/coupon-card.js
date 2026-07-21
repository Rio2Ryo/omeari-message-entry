/**
 * Coupon Card Component
 * クーポンカードのHTML生成とコピー機能
 */

/**
 * クーポンカードの HTML を生成する
 * @param {Object} coupon - クーポンデータ
 * @returns {string} HTML文字列
 */
export function renderCouponCard(coupon) {
  const videoSources = Array.isArray(coupon.videoSources) && coupon.videoSources.length > 0
    ? coupon.videoSources
    : (coupon.videoUrl ? [{ src: coupon.videoUrl, type: getVideoType(coupon.videoUrl) }] : []);

  return `
    <article class="coupon-card" data-coupon-id="${coupon.id}">
      ${coupon.discount ? `<span class="coupon-card__badge">${coupon.discount}</span>` : ''}
      <h2 class="coupon-card__title">${coupon.title}</h2>
      <p class="coupon-card__description">${coupon.description}</p>

      ${coupon.about ? `
        <section class="coupon-info" aria-labelledby="about-title-${coupon.id}">
          <h3 id="about-title-${coupon.id}" class="coupon-info__title">${coupon.about.title}</h3>
          <p class="coupon-info__text">${coupon.about.text}</p>
        </section>
      ` : ''}

      ${coupon.video ? `
        <section class="coupon-info coupon-info--video" aria-labelledby="video-title-${coupon.id}">
          <h3 id="video-title-${coupon.id}" class="coupon-info__title">${coupon.video.title}</h3>
          ${coupon.video.text ? `<p class="coupon-info__text">${coupon.video.text}</p>` : ''}
          ${videoSources.length > 0 ? `
            <div class="coupon-video-embed">
              <video
                class="coupon-video-embed__video"
                autoplay
                loop
                muted
                playsinline
                preload="auto"
                aria-label="実際に放映された映像">
                ${videoSources.map(source => `
                  <source src="${source.src}"${source.type ? ` type="${source.type}"` : ''}>
                `).join('')}
              </video>
            </div>
          ` : coupon.youtubeEmbedUrl ? `
            <div class="coupon-video-embed">
              <iframe
                class="coupon-video-embed__iframe"
                src="${coupon.youtubeEmbedUrl}"
                title="渋谷愛ビジョン公式YouTube LIVE"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowfullscreen>
              </iframe>
            </div>
          ` : ''}
          ${coupon.youtubeUrl ? `
            <div class="coupon-youtube-link">
              <p class="coupon-youtube-link__label">■${coupon.video.linkLabel || '渋谷愛ビジョン公式YouTubeはコチラでご覧いただけます。'}</p>
              <a class="coupon-info__link" href="${coupon.youtubeUrl}" target="_blank" rel="noopener noreferrer">${coupon.youtubeUrl}</a>
            </div>
          ` : ''}
        </section>
      ` : ''}

      ${coupon.details ? `
        <section class="coupon-details" aria-labelledby="details-title-${coupon.id}">
          <h3 id="details-title-${coupon.id}" class="coupon-details__title">『渋谷愛ビジョンおめあり祭23時』の詳細について！</h3>
          <ul class="coupon-details__list">
            ${coupon.details.map(detail => `<li class="coupon-details__item">${detail}</li>`).join('')}
          </ul>
          ${coupon.notes ? `
            <div class="coupon-details__notes">
              <p class="coupon-details__notes-title">注意事項</p>
              <ul class="coupon-details__notes-list">
                ${coupon.notes.map(note => `<li class="coupon-details__notes-item">${note}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
        </section>
      ` : ''}
      
      <section class="coupon-code-section" aria-label="クーポンコード">
        <div class="coupon-code-section__header">
          <span class="coupon-code-section__label">■クーポン</span>
          <span class="coupon-code-section__hint">※コピー</span>
        </div>
        <div class="coupon-code-area" data-code="${coupon.code}">
          <span class="coupon-code-area__code">${coupon.code}</span>
          <button class="btn-copy" data-copy-target="${coupon.code}" aria-label="クーポンコードをコピー">
            <span class="btn-copy__icon">⧉</span>
            <span class="btn-copy__text">コードをコピー</span>
          </button>
        </div>
      </section>
      

      <div class="coupon-steps">
        <p class="coupon-steps__title">ご利用手順</p>
        <ol class="coupon-steps__list">
          ${(coupon.steps || []).map(step => {
            const stepText = typeof step === 'string' ? step : step.text;
            const stepNotes = typeof step === 'string' ? [] : (step.notes || []);

            return `
              <li class="coupon-steps__item">
                <span class="coupon-steps__text">${stepText}</span>
                ${stepNotes.map(note => `<span class="coupon-steps__note">${note}</span>`).join('')}
              </li>
            `;
          }).join('')}
        </ol>
      </div>

      <a href="${coupon.buttonUrl}" class="btn-action" target="_blank" rel="noopener noreferrer">
        <span>${coupon.buttonText}</span>
        <span class="btn-action__icon">→</span>
      </a>

      ${coupon.closing ? `<p class="coupon-card__closing">${coupon.closing}</p>` : ''}
    </article>
  `;
}

function getVideoType(url) {
  if (url.endsWith('.mp4')) return 'video/mp4';
  if (url.endsWith('.webm')) return 'video/webm';
  return '';
}

/**
 * コピーボタンのイベントハンドラを設定する
 * @param {HTMLElement} container - クーポンカード群の親要素
 * @param {Function} onCopied - コピー成功時のコールバック
 */
export function setupCopyHandlers(container, onCopied) {
  container.addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('.btn-copy');
    if (!copyBtn) return;

    const code = copyBtn.dataset.copyTarget;
    if (!code) return;

    try {
      await copyToClipboard(code);

      // ボタンのフィードバック
      const iconEl = copyBtn.querySelector('.btn-copy__icon');
      const textEl = copyBtn.querySelector('.btn-copy__text');
      const origIcon = iconEl.textContent;
      const origText = textEl.textContent;

      copyBtn.classList.add('btn-copy--copied');
      iconEl.textContent = '✓';
      textEl.textContent = 'コピー済み';

      // コールバック呼び出し
      if (onCopied) onCopied(code);

      // 2秒後に元に戻す
      setTimeout(() => {
        copyBtn.classList.remove('btn-copy--copied');
        iconEl.textContent = origIcon;
        textEl.textContent = origText;
      }, 2000);
    } catch {
      // Clipboard API 非対応の場合のフォールバック
      fallbackCopy(code);
      if (onCopied) onCopied(code);
    }
  });

  // コード部分のクリックでもコピー可能にする
  container.addEventListener('click', (e) => {
    const codeArea = e.target.closest('.coupon-code-area');
    if (!codeArea || e.target.closest('.btn-copy')) return;

    const copyBtn = codeArea.querySelector('.btn-copy');
    if (copyBtn) copyBtn.click();
  });
}

/**
 * Clipboard API がハングする環境向けに短いタイムアウトを付ける
 */
async function copyToClipboard(text) {
  if (!navigator.clipboard?.writeText) {
    fallbackCopy(text);
    return;
  }

  const timeout = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Clipboard API timeout')), 800);
  });

  await Promise.race([
    navigator.clipboard.writeText(text),
    timeout,
  ]);
}

/**
 * Clipboard API 非対応時のフォールバック
 */
function fallbackCopy(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
  } catch (err) {
    console.error('コピーに失敗しました:', err);
  }
  document.body.removeChild(textarea);
}
