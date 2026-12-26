import { expect, test } from 'vitest'
import { createSampleData } from '@/data/sampleData'
import { countTags } from './tags'

const { seeds } = createSampleData('u', '2026-05-10')

test('タグは多い順に、重複なく並ぶ', () => {
  const tags = countTags(seeds).map(([tag]) => tag)
  expect(new Set(tags).size).toBe(tags.length)
  expect(tags.slice(0, 2).sort()).toEqual(['粘り強さ', '課題解決'].sort())
})

test('1つのタネに同じタグが重なっていても、1件と数える', () => {
  expect(countTags([{ ...seeds[0], tags: ['継続力', '継続力'] }])).toEqual([['継続力', 1]])
})
