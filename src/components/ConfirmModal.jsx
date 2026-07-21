import { useEffect, useRef } from 'react'

/** In-page confirmation dialog: Esc closes, focus is trapped and restored. */
export default function ConfirmModal({ open, rows, onClose, onConfirm }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const previous = document.activeElement
    const dialog = dialogRef.current
    dialog?.querySelector('[data-autofocus]')?.focus()

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab' || !dialog) return
      const focusables = Array.from(dialog.querySelectorAll('button'))
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('keydown', handleKey)
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="modal-backdrop"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        className="panel modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
      >
        <h2 id="confirm-title" className="panel-title">
          この内容でキメる？
        </h2>
        <ol className="modal-lines">
          {rows.map((row, i) => (
            <li key={i}>
              <span className="modal-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className={'modal-text' + (row ? '' : ' is-empty')}>
                {row || '（空白行）'}
              </span>
            </li>
          ))}
        </ol>
        <p className="modal-note">
          放映は毎日23:00〜23:05・1日12枠（先着順）。予約は放映当日18:59まで。
        </p>
        <div className="btn-row">
          <button type="button" className="btn" onClick={onClose}>
            もどって直す
          </button>
          <button
            type="button"
            className="btn btn-primary"
            data-autofocus
            onClick={onConfirm}
          >
            この内容で決定！
          </button>
        </div>
      </div>
    </div>
  )
}
