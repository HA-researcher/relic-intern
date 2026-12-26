import type { Seed } from '@/types'

/** タグと、それが付いたタネの数。多い順 */
export function countTags(seeds: Seed[]) {
  const counts = new Map<string, number>()
  for (const tag of seeds.flatMap((s) => [...new Set(s.tags)])) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1])
}
