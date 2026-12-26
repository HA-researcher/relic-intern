import { expect, test } from 'vitest'
import { campaignOf, safeReferrer } from './analytics'

test('流入元の印だけを残し、検索語は落とす', () => {
  expect(campaignOf('?q=バイト&utm_source=tiktok&tag=粘り強さ&utm_content=a')).toBe('?utm_source=tiktok&utm_content=a')
  expect(campaignOf('?q=バイト')).toBe('')
})

test('参照元は、ほかのサイトのドメインだけにする', () => {
  const origin = 'https://tanenote.example'
  expect(safeReferrer('https://www.tiktok.com/@name/video/1?x=1', origin)).toBe('https://www.tiktok.com/')
  expect(safeReferrer(`${origin}/seeds?q=バイト`, origin)).toBe('')
  expect(safeReferrer('', origin)).toBe('')
})
