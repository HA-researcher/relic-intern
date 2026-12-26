import { expect, test } from 'vitest'
import { createSampleData } from '@/data/sampleData'
import { toMarkdown } from './markdown'

const { seeds } = createSampleData('user', '2026-12-26')

test('すべてのタネの回答とメモを、原文のまま含む', () => {
  const md = toMarkdown(seeds, '')
  for (const seed of seeds) {
    expect(md).toContain(seed.memos.join('、'))
    for (const answer of seed.answers) expect(md).toContain(answer.body)
  }
  expect(md.match(/^## /gm)).toHaveLength(seeds.length)
})

test('会社が求めることは、書いたときだけ入る', () => {
  expect(toMarkdown(seeds, ' 粘り強い人\n')).toContain('# 会社が求めること\n\n粘り強い人\n\n# 経験の記録')
  expect(toMarkdown(seeds, '  ')).not.toContain('会社が求めること')
})

test('改行のある回答も、1つの項目に収まる', () => {
  const seed = { ...seeds[0], answers: [{ ...seeds[0].answers[0], body: '1行目\n# 2行目' }] }
  expect(toMarkdown([seed], '')).toContain('- 状況：1行目\n  # 2行目')
})
