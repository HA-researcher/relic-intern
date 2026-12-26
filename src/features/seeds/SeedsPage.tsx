import { Link, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { usePrDrafts, useSeeds } from '@/data/hooks'
import { Notice } from './Notice'
import { filterSeeds } from './seedFilter'
import { SeedList } from './SeedList'
import { SeedSearch } from './SeedSearch'
import { TagFilter } from './TagFilter'

/** 検索条件はすべて URL に持つ。詳細から戻っても、再読み込みしても消えない */
export function SeedsPage() {
  const { data: seeds, isError, refetch } = useSeeds()
  const { data: drafts = [] } = usePrDrafts()
  const [params, setParams] = useSearchParams()
  const filter = { q: params.get('q') ?? '', tags: params.getAll('tag') }

  const update = (patch: Record<string, string | string[] | null>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [key, value] of Object.entries(patch)) {
          next.delete(key)
          for (const v of [value ?? []].flat()) if (v) next.append(key, v)
        }
        return next
      },
      { replace: true, preventScrollReset: true },
    )

  if (isError)
    return (
      <Notice title="タネを読み込めませんでした">
        <Button variant="outline" onClick={() => refetch()}>もう一度読み込む</Button>
      </Notice>
    )
  if (!seeds)
    return (
      <div aria-busy="true" aria-label="読み込み中" className="grid gap-3">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-12" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    )

  const found = filterSeeds(seeds, filter)
  const filtering = filter.q.trim() !== '' || filter.tags.length > 0

  return (
    <>
      <h1 className="text-2xl font-bold">タネ</h1>
      {seeds.length === 0 ? (
        <Notice title="最初のタネを植えましょう" text="1日1問に答えると、ここに経験が貯まっていきます。">
          <Button asChild size="lg"><Link to="/">今日の1問に答える</Link></Button>
        </Notice>
      ) : (
        <>
          <div className="mt-4 grid gap-3">
            <SeedSearch q={filter.q} onSearch={(q) => update({ q })} />
            <TagFilter seeds={seeds} filter={filter} onChange={(tag) => update({ tag })} />
          </div>
          <p role="status" className="mt-4 text-sm text-muted-foreground">
            {filtering ? `${found.length}件見つかりました` : `これまでに${seeds.length}個のタネが貯まりました`}
          </p>
          {found.length === 0 ? (
            <Notice title="当てはまるタネがありません" text="言葉を短くするか、タグを減らしてみてください。">
              <Button variant="outline" onClick={() => update({ q: null, tag: null })}>条件をクリア</Button>
            </Notice>
          ) : (
            <SeedList seeds={found} drafts={drafts} />
          )}
        </>
      )}
    </>
  )
}
