import { describe, expect, it } from 'vitest'
import { formatPassUntil, isPassActive, passUntilFrom } from './pass'

describe('シーズンパスの期限', () => {
  it('3か月後の同じ日になり、年もまたげる', () => {
    expect(passUntilFrom('2026-04-10')).toBe('2026-07-10')
    expect(passUntilFrom('2026-12-26')).toBe('2027-03-26')
  })

  it('同じ日がない月は月末になる', () => {
    expect(passUntilFrom('2026-11-30')).toBe('2027-02-28')
    expect(passUntilFrom('2027-11-30')).toBe('2028-02-29')
    expect(passUntilFrom('2026-01-31')).toBe('2026-04-30')
  })

  it('期限の当日まで有効', () => {
    expect(isPassActive(null, '2026-07-10')).toBe(false)
    expect(isPassActive('2026-07-10', '2026-07-10')).toBe(true)
    expect(isPassActive('2026-07-10', '2026-07-11')).toBe(false)
  })

  it('年を含めて表示する', () => {
    expect(formatPassUntil('2027-03-26')).toBe('2027年3月26日')
  })
})
