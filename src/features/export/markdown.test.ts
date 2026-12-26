import { expect, test } from 'vitest'
import { createSampleData } from '@/data/sampleData'
import type { Seed } from '@/types'
import { requestText, toMarkdown } from './markdown'
import { compare, parseMarkdown } from './parse'

const { seeds } = createSampleData('user', '2026-12-26')
const withBody = (body: string): Seed => ({ ...seeds[0], answers: [{ ...seeds[0].answers[0], body }] })

const content = (s: Pick<Seed, 'id' | 'occurred_on' | 'title' | 'body' | 'memos' | 'aspects' | 'tags'>, answers: Partial<Seed['answers'][number]>[]) => ({
  id: s.id, occurred_on: s.occurred_on, title: s.title, body: s.body, memos: s.memos, aspects: [...s.aspects].sort(), tags: s.tags,
  answers: answers.map(({ star, question, body, answered_on }) => ({ star, question, body, answered_on })),
})

test('会社が求めることは、書いたときだけ入る', () => {
  expect(toMarkdown(seeds, 'match', ' 粘り強い人\n')).toContain('# 会社が求めること\n\n粘り強い人\n\n# 経験の記録')
  expect(toMarkdown(seeds, 'match', '  ')).not.toContain('会社が求めること')
})

test.each(['match', 'tidy', 'move'] as const)('書き出して取り込むと、同じ内容に戻る（%s）', (purpose) => {
  const { records, unreadable } = parseMarkdown(toMarkdown(seeds, purpose, '## 求める人\n- 日付：なし'))
  expect(unreadable).toBe(0)
  expect(records.map((r) => content({ ...r, id: r.id! }, r.answers))).toEqual(seeds.map((s) => content(s, s.answers)))
})

test.each([
  '  まじで大変だった。\n「無理」って言われたけど、やった！ ',
  '1行目\n\n# 見出しのような行\n## 2つ目\n- 日付：2020-01-01\n```',
  '**強調**：や:を含む',
  '改行で終わる\n',
])('記号や改行があっても、本人の言葉が変わらない: %j', (body) => {
  const { records } = parseMarkdown(toMarkdown([withBody(body)], 'move'))
  expect(records).toHaveLength(1)
  expect(records[0].answers[0].body).toBe(body)
})

test('「、」を含むメモも、分かれずに元へ戻る', () => {
  const memos = ['朝早く起きて、走った', '雨の日']
  const { records } = parseMarkdown(toMarkdown([{ ...seeds[0], title: null, memos }], 'move'))
  expect(records[0]).toMatchObject({ title: null, memos })
})

test('AI の返事に説明や記号の揺れがあっても読める', () => {
  const reply = `整理しました。\n\n\`\`\`markdown\n${toMarkdown(seeds.slice(0, 2), 'move')
    .replaceAll('- ID：', '- **ID**: ').replaceAll('- 日付：', '* 日付: ')}\`\`\`\n\n# 外した記録\n\n## ${seeds[2].title}\n重なっているため`
  const { records, unreadable } = parseMarkdown(reply)
  expect(records.map((r) => r.id)).toEqual(seeds.slice(0, 2).map((s) => s.id))
  expect(unreadable).toBe(0)
})

test('ありえない日付の記録や、関係のない文章は取り込まない', () => {
  expect(parseMarkdown('こんにちは').records).toEqual([])
  expect(parseMarkdown('## 記録\n- 日付：2026-02-31\n- 行動：動いた')).toEqual({ records: [], unreadable: 1 })
})

test('すでにあるタネは加えず、外されたタネだけを候補に出す', () => {
  const { records } = parseMarkdown(toMarkdown(seeds.slice(1), 'tidy'))
  const plan = compare(records, seeds)
  expect(plan.added).toEqual([])
  expect(plan.existing).toBe(seeds.length - 1)
  expect(plan.missing.map((s) => s.id)).toEqual([seeds[0].id])
})

test('ID が消えていても、日付と見出しが同じなら加えない', () => {
  const { records } = parseMarkdown(toMarkdown(seeds, 'tidy').replace(/^- ID：.*\n/gm, ''))
  expect(compare(records, seeds)).toMatchObject({ added: [], missing: [] })
})

test('別の記録を取り込むときは、いまのタネを消す候補にしない', () => {
  const { records } = parseMarkdown(toMarkdown([{ ...seeds[0], id: 'other' }], 'move'))
  const plan = compare(records, seeds)
  expect(plan.added).toHaveLength(1)
  expect(plan.missing).toEqual([])
})

test('整理の依頼文に書いた形式が、実際の書き出しと合っている', () => {
  const request = requestText('tidy')
  const labels = [...toMarkdown(seeds, 'move').matchAll(/^- ([^：（]+)/gm)].map((m) => m[1])
  for (const label of new Set(labels)) expect(request).toContain(label)
  // 依頼文の中の説明を、記録として読んでしまわない
  expect(parseMarkdown(request).records).toEqual([])
})
