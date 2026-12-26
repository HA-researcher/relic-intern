import { cn } from '@/lib/utils'
import type { Seed } from '@/types'
import { filterSeeds, usedTags, type SeedFilter } from './seedFilter'

interface Props {
  seeds: Seed[]
  filter: SeedFilter
  onChange: (tags: string[]) => void
}

/** タグでの絞り込み。件数は「いまの条件に、このタグを足したら何件か」 */
export function TagFilter({ seeds, filter, onChange }: Props) {
  const { q, tags } = filter
  // URL で指定されたタグは、使われていなくても外せるように出しておく
  const all = [...new Set([...usedTags(seeds), ...tags])]
  if (all.length === 0) return null
  return (
    <div
      role="group"
      aria-label="タグで絞り込む"
      className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:flex-wrap md:px-0"
    >
      {all.map((tag) => {
        const on = tags.includes(tag)
        const count = filterSeeds(seeds, { q, tags: on ? tags : [...tags, tag] }).length
        return (
          <button
            key={tag}
            type="button"
            aria-pressed={on}
            disabled={!on && count === 0}
            onClick={() => onChange(on ? tags.filter((t) => t !== tag) : [...tags, tag])}
            className={cn(
              'h-11 shrink-0 rounded-full border px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
              on ? 'border-primary bg-primary font-bold text-primary-foreground' : 'bg-card enabled:hover:bg-accent',
            )}
          >
            {tag} <span className="tabular-nums">{count}</span>
          </button>
        )
      })}
    </div>
  )
}
