import { PenCircle } from '@/components/PenCircle'
import { countTags } from '@/lib/tags'
import { cn } from '@/lib/utils'
import type { Seed } from '@/types'
import { filterSeeds, type SeedFilter } from './seedFilter'

interface Props {
  seeds: Seed[]
  filter: SeedFilter
  onChange: (tags: string[]) => void
}

/** タグでの絞り込み。件数は「いまの条件に、このタグを足したら何件か」 */
export function TagFilter({ seeds, filter, onChange }: Props) {
  const { q, tags } = filter
  // URL で指定されたタグは、使われていなくても外せるように出しておく
  const all = [...new Set([...countTags(seeds).map(([tag]) => tag), ...tags])]
  if (all.length === 0) return null
  return (
    <div
      role="group"
      aria-label="タグで絞り込む"
      className="-mx-5 flex gap-1 overflow-x-auto px-3 py-1 md:mx-0 md:flex-wrap md:px-0"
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
              'relative h-11 shrink-0 px-3.5 outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
              on ? 'font-bold' : 'enabled:hover:underline',
            )}
          >
            {tag} <span className="tabular-nums">{count}</span>
            <PenCircle />
          </button>
        )
      })}
    </div>
  )
}
