import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { usePrDrafts } from '@/data/hooks'
import { formatDate, journalToday } from '@/lib/date'
import { useMode } from '@/lib/mode'
import { missingStars, seedTitle, stageOf, type Stage } from '@/lib/stage'
import type { PrDraft, Seed } from '@/types'
import { Actions, PageStrip, Screen, WithSeed } from './parts'

const NEXT_JOB: Record<Stage, (missing: number) => string> = {
  seed: () => '明日からの1問に答えると、芽が出ます。',
  sprout: (n) => `あと${n}つ答えると、つぼみになります。`,
  bud: () => '自己PRに使える材料がそろいました。',
  flower: () => 'この経験は、もう自己PRで花を咲かせています。',
}
const NEXT_ESTEEM: Record<Stage, (missing: number) => string> = {
  seed: () => '明日からの1問に答えると、芽が出ます。',
  sprout: (n) => `あと${n}つ答えると、つぼみになります。`,
  bud: () => '言葉がそろって、つぼみがふくらみました。',
  flower: () => 'この言葉は、もう花を咲かせています。',
}

export function PlantedPage() {
  const { id } = useParams()
  const { data: drafts = [] } = usePrDrafts()
  return <WithSeed id={id}>{(seed, seeds) => <Planted seed={seed} seeds={seeds} drafts={drafts} />}</WithSeed>
}

function Planted({ seed, seeds, drafts }: { seed: Seed; seeds: Seed[]; drafts: PrDraft[] }) {
  const stage = stageOf(seed, drafts)
  const mode = useMode()
  const isToday = seed.occurred_on === journalToday()
  const words = [...seed.answers].sort((a, b) => b.created_at.localeCompare(a.created_at))[0]?.body

  return (
    <Screen meadow>
      <PageStrip left={formatDate(seed.occurred_on)} right={`貯まったタネ ${seeds.length}`} />
      <h1 className="mt-6 text-xl leading-relaxed font-bold md:text-2xl">
        {isToday ? (mode === 'esteem' ? '今日の小さな「できた」が、花畑にひとつ増えました' : '今日の経験が、将来の自己PRのタネになりました') : 'この日の経験に、言葉がひとつ増えました'}
      </h1>
      <blockquote className="ruled mt-2 px-1 font-note text-xl font-semibold break-words whitespace-pre-wrap">
        {words ?? seedTitle(seed)}
      </blockquote>
      <p className="mt-4 text-muted-foreground">{(mode === 'esteem' ? NEXT_ESTEEM : NEXT_JOB)[stage](missingStars(seed).length)}</p>

      <Actions>
        <Button asChild size="lg"><Link to="/">今日はここまで</Link></Button>
        {seed.body
          ? <Button asChild variant="ghost"><Link to={`/seeds/${seed.id}`}>このタネを見る</Link></Button>
          : <Button asChild variant="ghost"><Link to={`/seeds/${seed.id}/review`}>文章にしておく</Link></Button>}
      </Actions>
    </Screen>
  )
}
