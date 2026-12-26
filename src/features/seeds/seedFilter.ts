import { seedTitle } from '@/lib/stage'
import type { Seed } from '@/types'

export interface SeedFilter {
  q: string
  tags: string[]
}

/** 全角と半角、大文字と小文字の違いを無視して探す */
const normalize = (text: string) => text.normalize('NFKC').toLowerCase()

/** キーワードは空白区切り、タグは複数選べる。どちらも、すべてに当てはまるタネだけを残す */
export function filterSeeds(seeds: Seed[], { q, tags }: SeedFilter) {
  const words = normalize(q).split(/\s+/).filter(Boolean)
  return seeds.filter((seed) => {
    if (!tags.every((tag) => seed.tags.includes(tag))) return false
    const text = normalize(
      [seed.title, seed.body, ...seed.memos, ...seed.answers.map((a) => a.body)].filter(Boolean).join('\n'),
    )
    return words.every((word) => text.includes(word))
  })
}

/** 使われているタグを、多い順に並べる */
export function usedTags(seeds: Seed[]) {
  const counts = new Map<string, number>()
  for (const tag of seeds.flatMap((s) => s.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1]).map(([tag]) => tag)
}

/** 日付のうち先頭 length 文字が同じものをまとめる（10 = 日ごと、7 = 月ごと） */
export function groupByDate(seeds: Seed[], length: 7 | 10) {
  const groups = new Map<string, Seed[]>()
  for (const seed of seeds) {
    const key = seed.occurred_on.slice(0, length)
    groups.set(key, [...(groups.get(key) ?? []), seed])
  }
  return groups
}

/** 1日1問から生まれたタネは、タイトルもメモもないことがある。そのときは最初の回答で呼ぶ */
export const displayTitle = (seed: Seed) => seedTitle(seed) || seed.answers[0]?.body || '名前のないタネ'
