import { describe, it, expect } from 'vitest'
import {
  COLS,
  ROWS,
  codeUnitToGrapheme,
  commitRow,
  countGraphemes,
  emptyRows,
  graphemeToCodeUnit,
  insertText,
  sanitize,
  toGraphemes,
} from './message.js'

describe('toGraphemes', () => {
  it('counts full-width Japanese characters one per cell', () => {
    expect(toGraphemes('渋谷愛ビジョン')).toHaveLength(7)
  })

  it('keeps emoji and ZWJ sequences as single cells', () => {
    expect(toGraphemes('👨‍👩‍👧‍👦❤️あ')).toEqual(['👨‍👩‍👧‍👦', '❤️', 'あ'])
  })
})

describe('sanitize', () => {
  it('normalizes CRLF and strips control characters', () => {
    expect(sanitize('あ\r\nい\tうえ')).toBe('あ\nいうえ')
  })
})

describe('commitRow', () => {
  it('keeps 8 graphemes and cascades overflow to the next row', () => {
    const next = commitRow(emptyRows(), 0, 'あいうえおかきくけこ')
    expect(next[0]).toBe('あいうえおかきく')
    expect(next[1]).toBe('けこ')
  })

  it('pushes existing content down when cascading', () => {
    const rows = emptyRows()
    rows[1] = '１２３４５６７８'
    const next = commitRow(rows, 0, 'あいうえおかきくけ')
    expect(next[0]).toBe('あいうえおかきく')
    expect(next[1]).toBe('け１２３４５６７')
    expect(next[2]).toBe('８')
  })

  it('discards overflow past the last row', () => {
    const rows = emptyRows()
    const next = commitRow(rows, ROWS - 1, 'あいうえおかきくけこ')
    expect(next[ROWS - 1]).toBe('あいうえおかきく')
    expect(countGraphemes(next)).toBe(COLS)
  })
})

describe('insertText', () => {
  it('maps pasted lines onto rows and reports the caret', () => {
    const res = insertText(emptyRows(), 0, 0, 'おたんじょうび\nおめでとう！')
    expect(res.rows[0]).toBe('おたんじょうび')
    expect(res.rows[1]).toBe('おめでとう！')
    expect(res.row).toBe(1)
    expect(res.col).toBe(6)
  })

  it('wraps a long pasted line across rows', () => {
    const res = insertText(emptyRows(), 0, 0, 'あいうえおかきくけこさしすせそ')
    expect(res.rows[0]).toBe('あいうえおかきく')
    expect(res.rows[1]).toBe('けこさしすせそ')
    expect(res.row).toBe(1)
    expect(res.col).toBe(7)
  })

  it('inserts mid-row and shifts the tail', () => {
    const rows = emptyRows()
    rows[0] = 'あいう'
    const res = insertText(rows, 0, 1, 'ハート')
    expect(res.rows[0]).toBe('あハートいう')
    expect(res.row).toBe(0)
    expect(res.col).toBe(4)
  })

  it('discards text that does not fit on the board', () => {
    const res = insertText(emptyRows(), ROWS - 1, 0, 'あいうえおかきくけこ\nさしす')
    expect(res.rows[ROWS - 1]).toBe('あいうえおかきく')
    expect(res.row).toBe(ROWS - 1)
    expect(res.col).toBe(COLS)
  })

  it('advances the caret to the next row when a row fills exactly', () => {
    const res = insertText(emptyRows(), 0, 0, 'あいうえおかきく')
    expect(res.rows[0]).toBe('あいうえおかきく')
    expect(res.row).toBe(1)
    expect(res.col).toBe(0)
  })
})

describe('caret index mapping', () => {
  it('round-trips grapheme and code-unit indices around emoji', () => {
    const s = 'a👨‍👩‍👧‍👦あ'
    const cu = graphemeToCodeUnit(s, 2)
    expect(cu).toBe(1 + '👨‍👩‍👧‍👦'.length)
    expect(codeUnitToGrapheme(s, cu)).toBe(2)
  })
})
