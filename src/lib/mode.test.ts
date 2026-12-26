import { expect, test } from 'vitest'
import { MODE_COPY, MODES } from './mode'
import { SEASON_THEMES, VISUAL_THEMES } from './visualThemes'

test('モードは自己肯定感と就活の2つで、文言がそろっている', () => {
  expect(MODES.map((m) => m.id)).toEqual(['esteem', 'job'])
  for (const { id } of MODES) {
    expect(MODE_COPY[id].catchcopy).toContain('1日1問')
    expect(MODE_COPY[id].prLabel.length).toBeGreaterThan(0)
  }
  expect(MODE_COPY.esteem.prLabel).toBe('言葉の記録')
  expect(MODE_COPY.job.prLabel).toBe('自己PR')
})

test('ビジュアルテーマは季節4つが無料で定義されている', () => {
  expect(SEASON_THEMES).toHaveLength(4)
  expect(VISUAL_THEMES.every((t) => t.free)).toBe(true)
})
