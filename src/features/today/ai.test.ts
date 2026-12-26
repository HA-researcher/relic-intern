import { expect, test } from 'vitest'
import { aiWriter } from '@/ai'
import { createSampleData } from '@/data/sampleData'
import { PRESET_TAGS, type Seed } from '@/types'

const TODAY = '2026-05-10'
const { seeds } = createSampleData('u', TODAY)

test('今日メモしたタネは今日は聞かず、翌日に深掘りする', async () => {
  const memo: Seed = { ...seeds[1], id: 'new', occurred_on: TODAY }
  expect((await aiWriter.nextQuestion([memo], TODAY, 'job')).seed_id).toBeNull()
  expect((await aiWriter.nextQuestion([memo, ...seeds], '2026-05-11', 'job')).seed_id).toBe('new')
})

test('新しい経験についての質問は、続けて聞いても同じにならない', async () => {
  const a = await aiWriter.nextQuestion([], TODAY, 'job')
  const b = await aiWriter.nextQuestion([], TODAY, 'job')
  expect(a.question).not.toBe(b.question)
})

test('自己肯定感モードでは、前のタネを深掘りせず、毎日新しい小さな経験を聞く', async () => {
  const asked = []
  for (let i = 0; i < 8; i++) asked.push(await aiWriter.nextQuestion(seeds, TODAY, 'esteem'))
  expect(asked.every((q) => q.seed_id === null && q.hint)).toBe(true)
  expect(new Set(asked.map((q) => q.question)).size).toBe(8)
})

test('振り返り文は、メモと回答を原文のまま含む', async () => {
  await Promise.all(seeds.map(async (seed) => {
    const { title, body, tags } = await aiWriter.reflect(seed, 0)
    for (const w of [...seed.memos, ...seed.answers.map((a) => a.body)]) expect(body).toContain(w)
    expect(title).not.toBe('')
    expect(tags.length).toBeGreaterThan(0)
    for (const t of tags) expect(PRESET_TAGS).toContain(t)
  }))
})

test('作り直すと別の文章になり、材料がなければ失敗する', async () => {
  const [a, b] = await Promise.all([aiWriter.reflect(seeds[0], 0), aiWriter.reflect(seeds[0], 1)])
  expect(a.title).not.toBe(b.title)
  expect(a.body).not.toBe(b.body)
  await expect(aiWriter.reflect({ memos: [], aspects: ['did'], answers: [] }, 0)).rejects.toThrow()
})
