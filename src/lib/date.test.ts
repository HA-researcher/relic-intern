import { expect, test } from 'vitest'
import { addDays, journalToday, monthCells } from './date'

test('朝4時までは前日の記録として扱う', () => {
  expect(journalToday(new Date(2026, 0, 1, 1, 30))).toBe('2025-12-31')
  expect(journalToday(new Date(2026, 0, 1, 4, 0))).toBe('2026-01-01')
})

test('月をまたぐ日付計算と月カレンダー', () => {
  expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  const cells = monthCells(2026, 1)
  expect(cells[0]).toBe('2026-02-01')
  expect(cells).toHaveLength(28)
})
