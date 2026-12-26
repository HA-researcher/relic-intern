import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { Plant } from '@/components/Plant'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useDeleteSeed, usePrDrafts, useSeeds } from '@/data/hooks'
import { formatDate, toDateKey } from '@/lib/date'
import { missingStars, STAGE_LABEL, stageOf } from '@/lib/stage'
import { cn } from '@/lib/utils'
import { ASPECTS, PR_KIND_LABEL, STARS } from '@/types'
import { DeleteSeed } from './DeleteSeed'
import { Notice } from './Notice'
import { displayTitle } from './seedFilter'
import { StarSlot } from './StarSlot'

export function SeedDetailPage() {
  const { id = '' } = useParams()
  // 別のタネへ移ったら、書きかけの入力欄などを引き継がない
  return <SeedDetail key={id} id={id} />
}

function SeedDetail({ id }: { id: string }) {
  const { data: seeds, isError, refetch } = useSeeds()
  const { data: drafts = [] } = usePrDrafts()
  const remove = useDeleteSeed()
  const navigate = useNavigate()
  const fromList = useLocation().state?.fromList === true

  // 一覧から来たときは履歴を戻る。検索条件もスクロール位置も元のまま
  const backToList = () => (fromList ? navigate(-1) : navigate('/seeds', { replace: true }))

  if (isError)
    return (
      <Notice title="タネを読み込めませんでした">
        <Button variant="outline" onClick={() => refetch()}>もう一度読み込む</Button>
      </Notice>
    )
  if (!seeds)
    return (
      <div aria-busy="true" aria-label="読み込み中" className="grid gap-4">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-16" />
        <Skeleton className="h-40" />
      </div>
    )

  const seed = seeds.find((s) => s.id === id)
  if (!seed) {
    // 削除してから一覧へ戻るまでの一瞬
    if (remove.isPending || remove.isSuccess) return null
    return (
      <Notice title="このタネは見つかりませんでした" text="削除されたか、URL が違うようです。">
        <Button asChild variant="outline"><Link to="/seeds">タネの一覧へ</Link></Button>
      </Notice>
    )
  }

  const title = displayTitle(seed)
  const stage = stageOf(seed, drafts)
  const missing = missingStars(seed)
  const used = drafts.filter((d) => d.seed_ids.includes(seed.id))

  const onDelete = async () => {
    try {
      await remove.mutateAsync(seed.id)
      toast.success('タネを削除しました')
      backToList()
    } catch {
      toast.error('削除できませんでした。もう一度お試しください')
    }
  }

  return (
    <>
      <Button asChild variant="ghost" className="-ml-4">
        <Link
          to="/seeds"
          onClick={(e) => {
            if (!fromList || e.metaKey || e.ctrlKey || e.shiftKey) return
            e.preventDefault()
            backToList()
          }}
        >
          <ChevronLeft aria-hidden />
          タネの一覧
        </Link>
      </Button>

      <header className="mt-2 flex items-start gap-4">
        <Plant stage={stage} className="size-16" />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">{formatDate(seed.occurred_on)}・{STAGE_LABEL[stage]}</p>
          <h1 className={cn('mt-1 text-xl font-bold break-words', !seed.title && 'font-note font-semibold')}>{title}</h1>
          <div className="mt-2 flex flex-wrap gap-1.5 empty:hidden">
            {seed.tags.map((tag) => <Badge key={tag} variant="secondary">{tag}</Badge>)}
          </div>
        </div>
      </header>

      {seed.body && (
        <section className="mt-6">
          <h2 className="font-bold">振り返り</h2>
          <p className="mt-2 rounded-2xl border bg-card p-4 font-note leading-loose break-words whitespace-pre-wrap">
            {seed.body}
          </p>
        </section>
      )}

      {seed.memos.length > 0 && (
        <section className="mt-6">
          <h2 className="font-bold">その日のメモ</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {seed.memos.map((memo, i) => (
              <li key={i} className="max-w-full rounded-xl bg-muted px-3 py-1.5 font-note break-words">{memo}</li>
            ))}
          </ul>
          {seed.aspects.length > 0 && (
            <p className="mt-2 text-sm text-muted-foreground">
              {ASPECTS.filter((a) => seed.aspects.includes(a.id)).map((a) => a.label).join('、')}
            </p>
          )}
        </section>
      )}

      <section className="mt-8">
        <h2 className="font-bold">あなたの言葉（STAR）</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {missing.length > 0
            ? `あと${missing.length}つ答えると、自己PRの材料がそろいます。`
            : '自己PRの材料がそろいました。'}
        </p>
        <div className="mt-3 grid gap-3">
          {STARS.flatMap((star) => {
            const answers = seed.answers.filter((a) => a.star === star.id)
            // 同じ枠に複数の回答があることもある。0件なら空の枠を1つ出す
            return (answers.length > 0 ? answers : [undefined]).map((answer, i) => (
              <StarSlot key={`${star.id}-${i}`} seedId={seed.id} star={star} answer={answer} />
            ))
          })}
        </div>
      </section>

      {used.length > 0 && (
        <section className="mt-8">
          <h2 className="font-bold">このタネを使った下書き</h2>
          <ul className="mt-3 grid gap-3">
            {used.map((d) => (
              <li key={d.id}>
                <Link
                  to={`/pr/${d.id}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-4 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="min-w-0">
                    <span className="block font-bold break-words">
                      {[PR_KIND_LABEL[d.kind], d.strength, d.target_company].filter(Boolean).join('・')}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {formatDate(toDateKey(new Date(d.created_at)))}に作成・{d.target_length}字
                    </span>
                  </span>
                  <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8 grid gap-4">
        {seed.body === null ? (
          <Button asChild size="lg"><Link to={`/seeds/${seed.id}/review`}>このタネを文章にする</Link></Button>
        ) : (
          <Button asChild size="lg">
            <Link to={`/pr/new?seed=${encodeURIComponent(seed.id)}`}>このタネで自己PRを作る</Link>
          </Button>
        )}
        <div className="text-center">
          <DeleteSeed title={title} used={used.length > 0} disabled={remove.isPending} onDelete={onDelete} />
        </div>
      </div>
    </>
  )
}
