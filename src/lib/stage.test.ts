import { expect, test } from 'vitest'
import { createSampleData } from '@/data/sampleData'
import { stageOf } from './stage'

const { seeds, prDrafts } = createSampleData('u', '2026-05-10')
const [answered, memo, used, full] = seeds

test('自己肯定感モードでは、1つ答えれば花、文章だけならつぼみになる', () => {
  expect(stageOf(answered, [], 'esteem')).toBe('flower')
  expect(stageOf(memo, [], 'esteem')).toBe('seed')
  expect(stageOf({ ...memo, body: '集計をやり直した' }, [], 'esteem')).toBe('bud')
})

test('就活モードでは、STAR が埋まるほど育ち、自己PRに使うと花になる', () => {
  expect(stageOf(memo, prDrafts, 'job')).toBe('seed')
  expect(stageOf(answered, prDrafts, 'job')).toBe('sprout')
  expect(stageOf(full, prDrafts, 'job')).toBe('bud')
  expect(stageOf(used, prDrafts, 'job')).toBe('flower')
})
