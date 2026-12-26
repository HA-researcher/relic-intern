import { expect, test } from 'vitest'
import { kindOf, themeOf } from '.'

test('知らないテーマなら、いつもの花畑にする', () => {
  expect(themeOf('sold-out').id).toBe('classic')
})

test('すでに咲いている花の種類は変わらない', () => {
  const classic = themeOf('classic')
  expect(['sample-1', 'sample-2', 'sample-3', 'sample-4'].map((id) => classic.kinds.indexOf(kindOf(id, classic)))).toEqual([6,0,1,2])
})
