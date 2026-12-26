import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { usePrDrafts } from '@/data/hooks'
import { useCopy } from '@/lib/copy'
import { formatDate, journalToday } from '@/lib/date'
import { useMode } from '@/lib/mode'
import { missingStars, seedTitle, stageOf } from '@/lib/stage'
import type { PrDraft, Seed } from '@/types'
import { Actions, PageStrip, Screen, WithSeed } from './parts'

export function PlantedPage() {
  const { id } = useParams()
  const { data: drafts = [] } = usePrDrafts()
  return <WithSeed id={id}>{(seed, seeds) => <Planted seed={seed} seeds={seeds} drafts={drafts} />}</WithSeed>
}

function Planted({ seed, seeds, drafts }: { seed: Seed; seeds: Seed[]; drafts: PrDraft[] }) {
  const mode = useMode()
  const { title, next } = useCopy().planted({
    stage: stageOf(seed, drafts, mode),
    isToday: seed.occurred_on === journalToday(),
    missing: missingStars(seed).length,
    flowers: seeds.filter((s) => stageOf(s, drafts, mode) === 'flower').length,
  })
  const words = [...seed.answers].sort((a, b) => b.created_at.localeCompare(a.created_at))[0]?.body

  return (
    <Screen meadow>
      <PageStrip left={formatDate(seed.occurred_on)} right={`貯まったタネ ${seeds.length}`} />
      <h1 className="mt-6 text-xl leading-relaxed font-bold md:text-2xl">
        {title}
      </h1>
      <blockquote className="ruled mt-2 px-1 font-note text-xl font-semibold break-words whitespace-pre-wrap">
        {words ?? seedTitle(seed)}
      </blockquote>
      <p className="mt-4 text-muted-foreground">{next}</p>

      <Actions>
        <Button asChild size="lg"><Link to="/">今日はここまで</Link></Button>
        {seed.body
          ? <Button asChild variant="ghost"><Link to={`/seeds/${seed.id}`}>このタネを見る</Link></Button>
          : <Button asChild variant="ghost"><Link to={`/seeds/${seed.id}/review`}>文章にしておく</Link></Button>}
      </Actions>
    </Screen>
  )
}
