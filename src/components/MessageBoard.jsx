import { useEffect, useRef, useState } from 'react'
import {
  COLS,
  ROWS,
  codeUnitToGrapheme,
  commitRow,
  graphemeToCodeUnit,
  insertText,
  toGraphemes,
} from '../lib/message.js'

/**
 * 8x5 message board. Each row is backed by a visually hidden <input> (so IME
 * composition, selection and mobile keyboards behave natively) while the 8
 * cells render its graphemes. Overflow flows into the next row, Backspace at
 * the head of a row moves to the previous one, and paste distributes across
 * the board.
 */
export default function MessageBoard({ rows, setRows }) {
  const inputRefs = useRef([])
  const composingRef = useRef(false)
  const [composingRow, setComposingRow] = useState(-1)
  const [focusedRow, setFocusedRow] = useState(-1)
  const [caret, setCaret] = useState(null)
  const [pendingFocus, setPendingFocus] = useState(null)

  useEffect(() => {
    if (!pendingFocus) return
    const { row, col } = pendingFocus
    const input = inputRefs.current[row]
    if (input) {
      input.focus()
      const cu = graphemeToCodeUnit(rows[row], col)
      input.setSelectionRange(cu, cu)
      setCaret({ row, col: Math.min(col, COLS) })
    }
    setPendingFocus(null)
  }, [pendingFocus, rows])

  const updateCaretFromInput = (r, input) => {
    setCaret({ row: r, col: codeUnitToGrapheme(input.value, input.selectionStart ?? 0) })
  }

  const focusCell = (r, gCol) => {
    const input = inputRefs.current[r]
    if (!input) return
    input.focus()
    const cu = graphemeToCodeUnit(rows[r], gCol)
    input.setSelectionRange(cu, cu)
    setCaret({ row: r, col: Math.min(gCol, COLS) })
  }

  const applyChange = (r, value, selStart) => {
    setRows(commitRow(rows, r, value))
    let col = codeUnitToGrapheme(value, selStart ?? value.length)
    let row = r
    while (col >= COLS && row < ROWS - 1) {
      col -= COLS
      row += 1
    }
    setPendingFocus({ row, col: Math.min(col, COLS) })
  }

  const handleChange = (r) => (e) => {
    if (composingRef.current) {
      const next = rows.slice()
      next[r] = e.target.value
      setRows(next)
      updateCaretFromInput(r, e.target)
      return
    }
    applyChange(r, e.target.value, e.target.selectionStart)
  }

  const handleCompositionStart = (r) => () => {
    composingRef.current = true
    setComposingRow(r)
  }

  const handleCompositionEnd = (r) => (e) => {
    composingRef.current = false
    setComposingRow(-1)
    applyChange(r, e.target.value, e.target.selectionStart)
  }

  const handleKeyDown = (r) => (e) => {
    if (e.nativeEvent.isComposing) return
    const s = e.target.selectionStart ?? 0
    const end = e.target.selectionEnd ?? 0
    if (e.key === 'Backspace' && s === 0 && end === 0 && r > 0) {
      e.preventDefault()
      focusCell(r - 1, toGraphemes(rows[r - 1]).length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (r < ROWS - 1) focusCell(r + 1, 0)
    } else if (e.key === 'ArrowUp' && r > 0) {
      e.preventDefault()
      const col = codeUnitToGrapheme(rows[r], s)
      focusCell(r - 1, Math.min(col, toGraphemes(rows[r - 1]).length))
    } else if (e.key === 'ArrowDown' && r < ROWS - 1) {
      e.preventDefault()
      const col = codeUnitToGrapheme(rows[r], s)
      focusCell(r + 1, Math.min(col, toGraphemes(rows[r + 1]).length))
    } else if (e.key === 'ArrowLeft' && s === 0 && end === 0 && r > 0) {
      e.preventDefault()
      focusCell(r - 1, toGraphemes(rows[r - 1]).length)
    } else if (
      e.key === 'ArrowRight' &&
      s === rows[r].length &&
      end === rows[r].length &&
      r < ROWS - 1
    ) {
      e.preventDefault()
      focusCell(r + 1, 0)
    }
  }

  const handlePaste = (r) => (e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text')
    if (!text) return
    const gs = toGraphemes(rows[r])
    const sG = codeUnitToGrapheme(rows[r], e.target.selectionStart ?? 0)
    const eG = codeUnitToGrapheme(rows[r], e.target.selectionEnd ?? 0)
    let base = rows
    if (eG > sG) {
      base = rows.slice()
      base[r] = gs.slice(0, sG).concat(gs.slice(eG)).join('')
    }
    const res = insertText(base, r, sG, text)
    setRows(res.rows)
    setPendingFocus({ row: res.row, col: res.col })
  }

  const handleSelect = (r) => (e) => {
    if (!composingRef.current) updateCaretFromInput(r, e.target)
  }

  const handleFocus = (r) => (e) => {
    setFocusedRow(r)
    updateCaretFromInput(r, e.target)
  }

  const handleBlur = () => {
    setFocusedRow(-1)
    setCaret(null)
  }

  const handleCellPointerDown = (r, i) => (e) => {
    e.preventDefault()
    const rect = e.currentTarget.getBoundingClientRect()
    const after = e.clientX - rect.left > rect.width / 2 ? 1 : 0
    focusCell(r, Math.min(i + after, toGraphemes(rows[r]).length))
  }

  return (
    <div className="board" role="group" aria-label="メッセージ入力ボード（8文字×5行）">
      {rows.map((rowValue, r) => {
        const gs = toGraphemes(rowValue)
        const rowClass =
          'board-row' +
          (focusedRow === r ? ' is-focused' : '') +
          (composingRow === r ? ' is-composing' : '')
        return (
          <div key={r} className={rowClass}>
            <span className="row-label" aria-hidden="true">
              {r + 1}
            </span>
            <div
              className="row-cells"
              onPointerDown={(e) => {
                if (e.target === e.currentTarget) {
                  e.preventDefault()
                  focusCell(r, gs.length)
                }
              }}
            >
              <input
                ref={(el) => {
                  inputRefs.current[r] = el
                }}
                className="row-input"
                type="text"
                value={rowValue}
                aria-label={`メッセージ ${r + 1}行目（8文字まで）`}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint={r < ROWS - 1 ? 'next' : 'done'}
                onChange={handleChange(r)}
                onCompositionStart={handleCompositionStart(r)}
                onCompositionEnd={handleCompositionEnd(r)}
                onKeyDown={handleKeyDown(r)}
                onPaste={handlePaste(r)}
                onSelect={handleSelect(r)}
                onFocus={handleFocus(r)}
                onBlur={handleBlur}
              />
              {Array.from({ length: COLS }, (_, i) => {
                const active = focusedRow === r && caret && caret.row === r
                const caretBefore = active && caret.col === i
                const caretAfter = active && i === COLS - 1 && caret.col >= COLS
                const cellClass =
                  'cell' +
                  (gs[i] ? ' is-filled' : '') +
                  (caretBefore ? ' caret-before' : '') +
                  (caretAfter ? ' caret-after' : '')
                return (
                  <span
                    key={i}
                    className={cellClass}
                    aria-hidden="true"
                    onPointerDown={handleCellPointerDown(r, i)}
                  >
                    {gs[i] ?? ''}
                  </span>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
