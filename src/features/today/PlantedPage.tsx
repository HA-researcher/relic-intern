import { Link, useParams } from 'react-router'
import { Landscape } from '@/components/Landscape'
import { Button } from '@/components/ui/button'
import { usePrDrafts } from '@/data/hooks'
import { formatDate, journalToday } from '@/lib/date'
import { missingStars, seedTitle, stageOf, type Stage } from '@/lib/stage'
import type { PrDraft, Seed } from '@/types'
import { Actions, PageStrip, Screen, WithSeed } from './parts'

const NEXT: Record<Stage, (missing: number) => string> = {
  seed: () => '明日からの1問に答えると、芽が出ます。',
  sprout: (n) => `あと${n}つ答えると、つぼみになります。`,
  bud: () => '自己PRに使える材料がそろいました。',
  flower: () => 'この経験は、もう自己PRで花を咲かせています。',
}

export function PlantedPage() {
  const { id } = useParams()
  const { data: drafts = [] } = usePrDrafts()
  return <WithSeed id={id}>{(seed, seeds) => <Planted seed={seed} seeds={seeds} drafts={drafts} />}</WithSeed>
}

function Planted({ seed, seeds, drafts }: { seed: Seed; seeds: Seed[]; drafts: PrDraft[] }) {
  const stage = stageOf(seed, drafts)
  const isToday = seed.occurred_on === journalToday()
  const words = [...seed.answers].sort((a, b) => b.created_at.localeCompare(a.created_at))[0]?.body
  const others = seeds.filter((s) => s.id !== seed.id).map((s) => stageOf(s, drafts))

  return (
    <Screen>
      <Landscape stages={[stage, ...others]} className="h-60 md:h-72" />
      <PageStrip left={formatDate(seed.occurred_on)} right={`貯まったタネ ${seeds.length}`} />
      <h1 className="mt-6 text-xl leading-relaxed font-bold md:text-2xl">
        {isToday ? '今日の経験が、将来の自己PRのタネになりました' : 'この日の経験に、言葉がひとつ増えました'}
      </h1>
      <blockquote className="ruled mt-2 px-1 font-note text-xl font-semibold break-words whitespace-pre-wrap">
        {words ?? seedTitle(seed)}
      </blockquote>
      <p className="mt-4 text-muted-foreground">{NEXT[stage](missingStars(seed).length)}</p>


      <Actions>
        <Button asChild size="lg"><Link to="/">今日はここまで</Link></Button>
        {seed.body
          ? <Button asChild variant="ghost"><Link to={`/seeds/${seed.id}`}>このタネを見る</Link></Button>
          : <Button asChild variant="ghost"><Link to={`/seeds/${seed.id}/review`}>文章にしておく</Link></Button>}
      </Actions>
    </Screen>
  )
}
