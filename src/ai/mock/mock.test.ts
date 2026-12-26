import { expect, test } from 'vitest'
import { createSampleData } from '@/data/sampleData'
import { missingStars } from '@/lib/stage'
import { aiWriter } from '..'

const { seeds } = createSampleData('u', '2026-05-10')

test('今日の1問は、まだ埋まっていない STAR を聞く', async () => {
  const q = await aiWriter.nextQuestion(seeds, '2026-05-10', 'job')
  const seed = seeds.find((s) => s.id === q.seed_id)!
  expect(missingStars(seed)).toContain(q.star)
  expect((await aiWriter.nextQuestion([], '2026-05-10', 'job')).seed_id).toBeNull()
})

test('自己PRは、本人の言葉を原文のまま引用する', async () => {
  const seed = seeds.find((s) => missingStars(s).length === 0)!
  const sections = await aiWriter.writePr(
    [seed],
    { kind: 'self_pr', target_length: 400, strength: '粘り強さ', target_company: null, writing_style: 'desu' }, 0)
  const text = sections.map((s) => s.text).join('')
  for (const a of seed.answers) expect(text).toContain(a.body)
})
