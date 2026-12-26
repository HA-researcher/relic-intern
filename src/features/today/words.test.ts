import { expect, test } from 'vitest'
import { excerpt, mergeWords, splitWords } from './words'

test('読点と改行で区切り、入力中の言葉は残す', () => {
  expect(splitWords('ゼミ、発表\n緊張')).toEqual({ words: ['ゼミ', '発表'], rest: '緊張' })
  expect(splitWords('、 、\n')).toEqual({ words: [], rest: '' })
  expect(splitWords('1,500円')).toEqual({ words: [], rest: '1,500円' })
  expect(mergeWords(['ゼミ'], ['ゼミ', '発表'])).toEqual(['ゼミ', '発表'])
})

test('見出しは最初の一文の抜き出し', () => {
  expect(excerpt('\n店長に相談した。そのあと')).toBe('店長に相談した')
  expect(excerpt('あ'.repeat(30))).toBe(`${'あ'.repeat(24)}…`)
  expect(excerpt('！')).toBe('！')
})
