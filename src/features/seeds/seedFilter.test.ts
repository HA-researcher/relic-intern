import { expect, test } from 'vitest'
import { createSampleData } from '@/data/sampleData'
import { displayTitle, filterSeeds, groupByDate, usedTags } from './seedFilter'

const { seeds } = createSampleData('u', '2026-05-20')
const ids = (q: string, tags: string[] = []) => filterSeeds(seeds, { q, tags }).map((s) => s.id)

test('タイトル、メモ、回答、本文のどこにあっても見つかる', () => {
  expect(ids('取り戻した')).toEqual(['sample-7']) // タイトル
  expect(ids('集計が合わない')).toEqual(['sample-2']) // メモだけのタネ
  expect(ids('面倒がられた')).toEqual(['sample-7']) // 回答
  expect(ids('自然に続いた')).toEqual(['sample-8']) // 本文
  expect(ids('')).toHaveLength(seeds.length)
})

test('空白区切りはすべて含むものに絞り、全角と半角を区別しない', () => {
  expect(ids('ゼミ　付箋')).toEqual(['sample-3'])
  expect(ids('３０日')).toEqual(['sample-4'])
})

test('タグは選ぶほど絞られ、キーワードとも組み合わせられる', () => {
  expect(ids('', ['粘り強さ'])).toEqual(['sample-4', 'sample-6', 'sample-7'])
  expect(ids('', ['粘り強さ', '課題解決'])).toEqual(['sample-7'])
  expect(ids('先生', ['粘り強さ'])).toEqual(['sample-6'])
})

test('タグは多い順に、重複なく並ぶ', () => {
  const tags = usedTags(seeds)
  expect(new Set(tags).size).toBe(tags.length)
  expect(tags.slice(0, 2).sort()).toEqual(['粘り強さ', '課題解決'].sort())
})

test('同じ日の複数のタネをまとめる', () => {
  expect(groupByDate(seeds, 10).get('2026-05-07')?.map((s) => s.id)).toEqual(['sample-5', 'sample-6'])
  expect([...groupByDate(seeds, 7).keys()]).toEqual(['2026-05', '2026-04'])
})

test('タイトルもメモもないタネは、最初の回答で呼ぶ', () => {
  const seed = { ...seeds[0], title: null, memos: [] }
  expect(displayTitle(seed)).toBe(seed.answers[0].body)
  expect(displayTitle({ ...seed, answers: [] })).toBe('名前のないタネ')
})
