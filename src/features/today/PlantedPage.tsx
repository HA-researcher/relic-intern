import { Link, useParams } from 'react-router'
import { Landscape } from '@/components/Landscape'
import { Plant } from '@/components/Plant'
import { Button } from '@/components/ui/button'
import { usePrDrafts } from '@/data/hooks'
import { journalToday } from '@/lib/date'
import { missingStars, seedTitle, stageOf, type Stage } from '@/lib/stage'
import { cn } from '@/lib/utils'
import type { PrDraft, Seed } from '@/types'
import { Actions, SCENE, Screen, WithSeed } from './parts'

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
      <div className="relative">
        {/* 先頭は風景の中央に生える。今回のタネをそこに大きく重ねるので、隠れる大きさの seed を置く */}
        <Landscape stages={['seed', ...others]} className={cn(SCENE, 'h-60 md:h-72')} />
        <div className="absolute inset-x-0 bottom-0 flex justify-center">
          <Plant stage={stage} className="size-32 origin-bottom animate-in duration-1000 zoom-in-50 md:size-40" />
        </div>
      </div>
      <div className="text-center">
        <h1 className="mt-4 text-2xl leading-relaxed font-bold">
          {isToday ? '今日の経験が、将来の自己PRのタネになりました' : 'あの日の経験が、自己PRにまた一歩近づきました'}
        </h1>
        <p className="mt-2 text-muted-foreground">{NEXT[stage](missingStars(seed).length)}</p>
      </div>

      <blockquote className="mt-6 rounded-2xl bg-accent px-5 py-4 font-note text-lg leading-relaxed break-words whitespace-pre-wrap">
        {words ?? seedTitle(seed)}
      </blockquote>

      <section aria-labelledby="field" className="mt-6">
        <h2 id="field" className="text-center">
          これまでに <strong className="text-2xl">{seeds.length}</strong> 個の経験が貯まりました
        </h2>
        {seed.tags.length > 0 && (
          <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {seed.tags.map((tag) => (
              <li key={tag}>「{tag}」の経験 {seeds.filter((s) => s.tags.includes(tag)).length}個</li>
            ))}
          </ul>
        )}
      </section>

      <Actions>
        <Button asChild size="lg"><Link to="/">今日はここまで</Link></Button>
        {seed.body
          ? <Button asChild variant="ghost"><Link to={`/seeds/${seed.id}`}>このタネを見る</Link></Button>
          : <Button asChild variant="ghost"><Link to={`/seeds/${seed.id}/review`}>文章にしておく</Link></Button>}
      </Actions>
    </Screen>
  )
}
