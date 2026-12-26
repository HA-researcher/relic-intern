import { formatMonth, fromDateKey } from '@/lib/date'
import type { PrDraft, Seed } from '@/types'
import { SeedCard } from './SeedCard'
import { groupByDate } from './seedFilter'

/** 新しい順の一覧。月ごとに見出しを付ける */
export function SeedList({ seeds, drafts }: { seeds: Seed[]; drafts: PrDraft[] }) {
  return [...groupByDate(seeds, 7)].map(([month, group]) => (
    <section key={month} className="mt-6">
      <h2 className="text-sm font-bold text-muted-foreground">{formatMonth(fromDateKey(`${month}-01`))}</h2>
      <ul className="mt-2 grid gap-3">
        {group.map((seed) => (
          <li key={seed.id}><SeedCard seed={seed} drafts={drafts} /></li>
        ))}
      </ul>
    </section>
  ))
}
