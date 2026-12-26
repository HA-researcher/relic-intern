import { Link } from 'react-router'
import { OwnWords } from '@/components/OwnWords'
import { Plant } from '@/components/Plant'
import { useCopy } from '@/lib/copy'
import { formatDate } from '@/lib/date'
import { useMode } from '@/lib/mode'
import { missingStars, STAGE_LABEL, stageOf } from '@/lib/stage'
import { STARS, type PrDraft, type Seed } from '@/types'
import { displayTitle } from './seedFilter'

function SeedRow({ seed, drafts }: { seed: Seed; drafts: PrDraft[] }) {
  const copy = useCopy()
  const stage = stageOf(seed, drafts, useMode())
  const filled = STARS.length - missingStars(seed).length
  return (
    <Link
      to={`/seeds/${seed.id}`}
      state={{ fromList: true }}
      className="group flex gap-4 rounded-xl py-5 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Plant stage={stage} id={seed.id} className="size-16" />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted-foreground">
          {formatDate(seed.occurred_on)}・{STAGE_LABEL[stage]}・{copy.filled(filled)}
        </p>
        <h3 className="mt-1 line-clamp-2 leading-relaxed font-bold break-words underline-offset-4 group-hover:underline">
          {seed.title || <OwnWords>{displayTitle(seed)}</OwnWords>}
        </h3>
        {seed.body && (
          <p className="mt-1 line-clamp-2 font-note leading-relaxed break-words text-muted-foreground">{seed.body}</p>
        )}
        {seed.tags.length > 0 && (
          <p className="mt-1 text-sm break-words text-muted-foreground">{seed.tags.join('、')}</p>
        )}
      </div>
    </Link>
  )
}

/** カードにせず、区切り線で分けた行として並べる */
export function SeedRows({ seeds, drafts }: { seeds: Seed[]; drafts: PrDraft[] }) {
  return (
    <ul className="divide-y">
      {seeds.map((seed) => (
        <li key={seed.id}><SeedRow seed={seed} drafts={drafts} /></li>
      ))}
    </ul>
  )
}
