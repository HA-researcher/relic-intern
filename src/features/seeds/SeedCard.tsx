import { Link } from 'react-router'
import { Plant } from '@/components/Plant'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/date'
import { missingStars, STAGE_LABEL, stageOf } from '@/lib/stage'
import { cn } from '@/lib/utils'
import { STARS, type PrDraft, type Seed } from '@/types'
import { displayTitle } from './seedFilter'

export function SeedCard({ seed, drafts }: { seed: Seed; drafts: PrDraft[] }) {
  const stage = stageOf(seed, drafts)
  const filled = STARS.length - missingStars(seed).length
  return (
    <Link
      to={`/seeds/${seed.id}`}
      state={{ fromList: true }}
      className="flex gap-3 rounded-2xl border bg-card p-4 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Plant stage={stage} className="size-12" />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">
          {formatDate(seed.occurred_on)}・{STAGE_LABEL[stage]}・STAR {filled}/{STARS.length}
        </p>
        <h3 className={cn('mt-1 line-clamp-2 font-bold break-words', !seed.title && 'font-note font-semibold')}>
          {displayTitle(seed)}
        </h3>
        {seed.body && (
          <p className="mt-1 line-clamp-2 font-note text-sm break-words text-muted-foreground">{seed.body}</p>
        )}
        <div className="mt-2 flex flex-wrap gap-1.5 empty:hidden">
          {seed.body === null && <Badge variant="outline">まだ文章にしていません</Badge>}
          {seed.tags.map((tag) => (
            <Badge key={tag} variant="secondary">{tag}</Badge>
          ))}
        </div>
      </div>
    </Link>
  )
}
