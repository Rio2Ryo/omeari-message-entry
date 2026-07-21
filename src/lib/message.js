export const ROWS = 5
export const COLS = 8
export const MAX_CHARS = ROWS * COLS

const segmenter =
  typeof Intl !== 'undefined' && Intl.Segmenter
    ? new Intl.Segmenter('ja', { granularity: 'grapheme' })
    : null

/** Split a string into user-visible characters (grapheme clusters). */
export function toGraphemes(str) {
  if (!str) return []
  if (segmenter) return Array.from(segmenter.segment(str), (s) => s.segment)
  return Array.from(str)
}

export function emptyRows() {
  return Array.from({ length: ROWS }, () => '')
}

export function countGraphemes(rows) {
  return rows.reduce((n, row) => n + toGraphemes(row).length, 0)
}

/** Normalize newlines and strip control characters (keeps \n). */
export function sanitize(text) {
  return String(text)
    .replace(/\r\n?/g, '\n')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '')
}

/**
 * Replace row `r` with `graphemes`; anything beyond COLS is pushed onto the
 * start of the next row, cascading down. Overflow past the last row is
 * discarded. Returns a new rows array.
 */
function cascade(rows, r, graphemes) {
  const next = rows.slice()
  let carry = graphemes
  for (let i = r; i < ROWS; i++) {
    const merged = i === r ? carry : carry.concat(toGraphemes(next[i]))
    next[i] = merged.slice(0, COLS).join('')
    carry = merged.slice(COLS)
    if (carry.length === 0) break
  }
  return next
}

/** Commit a raw single-row input value into the board (with overflow cascade). */
export function commitRow(rows, r, rawValue) {
  const flat = sanitize(rawValue).replace(/\n/g, '')
  return cascade(rows, r, toGraphemes(flat))
}

/**
 * Insert (possibly multi-line) text at grapheme position (startRow, startCol).
 * Newlines advance to the next row; long lines cascade. Text that does not fit
 * on the 5x8 board is discarded. Returns { rows, row, col } where row/col is
 * the caret position (in graphemes) after the insertion.
 */
export function insertText(rows, startRow, startCol, text) {
  let next = rows.slice()
  const lines = sanitize(text).split('\n')
  let row = Math.min(startRow, ROWS - 1)
  let col = startCol

  for (let li = 0; li < lines.length; li++) {
    if (li > 0) {
      if (row >= ROWS - 1) break
      row += 1
      col = 0
    }
    const line = toGraphemes(lines[li])
    if (line.length === 0) continue
    const cur = toGraphemes(next[row])
    col = Math.min(col, cur.length)
    const merged = cur.slice(0, col).concat(line, cur.slice(col))
    next = cascade(next, row, merged)
    let pos = col + line.length
    while (pos > COLS && row < ROWS - 1) {
      pos -= COLS
      row += 1
    }
    col = Math.min(pos, COLS)
  }

  if (col >= COLS && row < ROWS - 1) {
    row += 1
    col = 0
  } else {
    col = Math.min(col, COLS)
  }
  return { rows: next, row, col }
}

/** Code-unit index in `str` of the grapheme boundary `gIndex`. */
export function graphemeToCodeUnit(str, gIndex) {
  return toGraphemes(str).slice(0, gIndex).join('').length
}

/** Grapheme boundary index for a code-unit offset (rounded to a boundary). */
export function codeUnitToGrapheme(str, cuIndex) {
  const gs = toGraphemes(str)
  let cu = 0
  let i = 0
  for (; i < gs.length; i++) {
    if (cu >= cuIndex) break
    cu += gs[i].length
  }
  return i
}
