import { expect, test } from 'vitest'
import { aiWriter } from '@/ai'
import { createSampleData } from '@/data/sampleData'
import { countChars } from '@/lib/utils'
import type { PrConditions, PrSection, Seed } from '@/types'

const { seeds } = createSampleData('u', '2026-05-10')
const persistent = seeds.filter((s) => s.tags.includes('粘り強さ'))
const base: PrConditions = {
  kind: 'self_pr', target_length: 400, strength: '粘り強さ', target_company: null, writing_style: 'desu',
}
const join = (sections: PrSection[]) => sections.map((s) => s.text).join('')
const write = async (input: Seed[], patch: Partial<PrConditions> = {}, attempt = 0) =>
  join(await aiWriter.writePr(input, { ...base, ...patch }, attempt))
const withAnswer = (body: string): Seed => ({
  ...persistent[0],
  answers: [{ ...persistent[0].answers[0], star: 'action', body }],
})

test('どの条件、タネの数、作り直しでも、文字数の上限を超えない', async () => {
  for (const target_length of [200, 300, 400, 600])
    for (const kind of ['self_pr', 'gakuchika'] as const)
      for (const writing_style of ['desu', 'dearu'] as const)
        for (const count of [1, 2, 3])
          for (const attempt of [0, 1, 2]) {
            const text = await write(persistent.slice(0, count), { target_length, kind, writing_style, target_company: '株式会社みどりの企画職' }, attempt)
            expect(countChars(text)).toBeLessThanOrEqual(target_length)
          }
})

test('種別、文字数、応募先、文体のすべてを反映する', async () => {
  expect(await write(persistent)).toContain('強み')
  expect(await write(persistent, { kind: 'gakuchika' })).toContain('学生時代に力を入れた')
  expect(await write(persistent, { target_company: '株式会社みどり' })).toContain('株式会社みどり')

  const short = countChars(await write(persistent, { target_length: 200 }))
  const long = countChars(await write(persistent, { target_length: 600 }))
  expect(long).toBeGreaterThan(short * 2)

  // 引用は本人の文体のままなので、除いてから確かめる
  const connectives = async (writing_style: PrConditions['writing_style'], attempt: number) =>
    (await write(persistent, { writing_style, target_length: 600 }, attempt)).replace(/「[^「」]*」/g, '')
  for (const attempt of [0, 1, 2]) {
    expect(await connectives('dearu', attempt)).not.toMatch(/です|ます|ました|でした/)
    for (const sentence of (await connectives('desu', attempt)).split('。').filter(Boolean))
      expect(sentence).toMatch(/(です|ます|ました|でした)$/)
  }
})

test('余裕があれば、すべての回答を原文のまま含む', async () => {
  const text = await write(persistent, { target_length: 600 })
  for (const a of persistent.flatMap((s) => s.answers)) expect(text).toContain(`「${a.body}」`)

  const raw = '  まじで大変だった。\n「無理」って言われたけど、やった！ '
  expect(await write([withAnswer(raw)])).toContain(raw)
})

test('入りきらない回答は、途中で切らずに丸ごと外す', async () => {
  const sections = await aiWriter.writePr(persistent, { ...base, target_length: 200 }, 0)
  const bodies = persistent.flatMap((s) => s.answers.map((a) => a.body))
  const quoted = [...join(sections).matchAll(/「([^「」]*)」/g)].map((m) => m[1])
  expect(quoted.length).toBeGreaterThan(0)
  for (const q of quoted) expect(bodies).toContain(q)

  const tooLong = await write([withAnswer('あ'.repeat(300))], { target_length: 200 })
  expect(tooLong).not.toContain('あああ')
  expect(tooLong).not.toContain('自分の言葉')
})

test('200字でも、選んだタネすべての行動が入る', async () => {
  const two = persistent.filter((s) => s.answers.length === 4)
  const text = await write(two, { target_length: 200 })
  for (const s of two) expect(text).toContain(s.answers.find((a) => a.star === 'action')!.body)
})

test('回答がないタネは、メモの言葉で書く', async () => {
  const memoOnly = seeds.find((s) => s.answers.length === 0)!
  const text = await write([memoOnly], { strength: null })
  for (const m of memoOnly.memos) expect(text).toContain(`「${m}」`)
})

test('作り直すと、つなぎの言葉が変わる', async () => {
  const texts = await Promise.all([0, 1, 2].map((n) => write(persistent, {}, n)))
  expect(new Set(texts).size).toBe(3)
})
