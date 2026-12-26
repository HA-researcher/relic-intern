import { expect, test } from 'vitest'
import { createSampleData } from '@/data/sampleData'
import type { Seed } from '@/types'
import { splitQuotes, unusedAnswers } from './quotes'

const { seeds, prDrafts } = createSampleData('u', '2026-05-10')
const quoted = (text: string, from: Seed[]) => splitQuotes(text, from).filter((p) => p.quoted).map((p) => p.text)

test('本人の言葉と、つなぎの言葉を分ける', () => {
  const body = '「無理」と言われた(笑)'
  const seed: Seed = { ...seeds[0], answers: [{ ...seeds[0].answers[0], body }] }
  const text = `そこで、「${body}」という場面がありました。`
  expect(quoted(text, [seed])).toEqual([`「${body}」`])
  expect(splitQuotes(text, [seed]).map((p) => p.text).join('')).toBe(text)
})

test('元のタネが消えていても、引用を見分ける', () => {
  expect(quoted('私は、「続けた」のです。', [])).toEqual(['「続けた」'])
  expect(quoted('私は、「「無理」と言われた」のです。', [])).toEqual(['「「無理」と言われた」'])
  expect(quoted('私の強みは粘り強さです。', seeds)).toEqual([])
})

test('下書きに入っていない回答を見つける', () => {
  const draft = prDrafts[0]
  const seed = seeds.find((s) => s.id === draft.seed_ids[0])!
  expect(unusedAnswers(seed, draft)).toEqual([])
  const shorter = { ...draft, sections: draft.sections.filter((s) => s.role !== 'task') }
  expect(unusedAnswers(seed, shorter).map((a) => a.star)).toEqual(['task'])
})
