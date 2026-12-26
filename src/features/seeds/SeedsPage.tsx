import { Link, useSearchParams } from 'react-router'
import { ClearDataButton } from '@/components/ClearData'
import { DataLossNote } from '@/components/DataLossNote'
import { LoadError, Loading } from '@/components/LoadState'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { usePrDrafts, useSeeds } from '@/data/hooks'
import { isSample } from '@/data/sampleData'
import { Notice } from './Notice'
import { SeedCalendar } from './SeedCalendar'
import { filterSeeds } from './seedFilter'
import { SeedList } from './SeedList'
import { SeedSearch } from './SeedSearch'
import { TagFilter } from './TagFilter'

const VIEWS = [
  { id: 'list', label: '一覧' },
  { id: 'calendar', label: 'カレンダー' },
]

/** 検索条件はすべて URL に持つ。詳細から戻っても、再読み込みしても消えない */
export function SeedsPage() {
  const { data: seeds, isError, refetch } = useSeeds()
  const { data: drafts = [] } = usePrDrafts()
  const [params, setParams] = useSearchParams()
  const filter = { q: params.get('q') ?? '', tags: params.getAll('tag') }
  const view = params.get('view') === 'calendar' ? 'calendar' : 'list'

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

  if (isError) return <LoadError message="タネを読み込めませんでした。" onRetry={() => void refetch()} />
  if (!seeds) return <Loading />

  const found = filterSeeds(seeds, filter)
  const filtering = filter.q.trim() !== '' || filter.tags.length > 0

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">タネ</h1>
        {seeds.length > 0 && (
          <ToggleGroup
            type="single"
            variant="outline"
            aria-label="表示の切り替え"
            value={view}
            onValueChange={(v) => v && update({ view: v === 'calendar' ? v : null })}
          >
            {VIEWS.map(({ id, label }) => (
              <ToggleGroupItem
                key={id}
                value={id}
                className="h-11 px-4"
              >
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      </div>
      {seeds.length === 0 ? (
        <Notice title="最初のタネを植えましょう" text="1日1問に答えると、ここに経験が貯まっていきます。">
          <Button asChild size="lg" className="w-full sm:w-auto"><Link to="/">今日の1問に答える</Link></Button>
          <Button asChild variant="ghost"><Link to="/import">書き出した記録を取り込む</Link></Button>
        </Notice>
      ) : (
        <>
          <aside aria-label="記録についての注意" className="mt-4 grid gap-3 border border-print p-4">
            {seeds.some(isSample) && (
              <>
                <p className="text-sm leading-relaxed">
                  はじめから入っているタネはサンプルです。空にしてから、自分の記録を始められます。
                </p>
                <ClearDataButton />
              </>
            )}
            <DataLossNote />
          </aside>
          <div className="mt-4 grid gap-3">
            <SeedSearch q={filter.q} onSearch={(q) => update({ q })} />
            <TagFilter seeds={seeds} filter={filter} onChange={(tag) => update({ tag })} />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3">
            <p role="status" className="text-sm text-muted-foreground">
              {filtering ? `${found.length}件見つかりました` : `これまでに${seeds.length}個のタネが貯まりました`}
            </p>
            <Button asChild variant="ghost" className="px-0"><Link to="/export">すべて書き出す</Link></Button>
          </div>
          {found.length === 0 ? (
            <Notice title="当てはまるタネがありません" text="言葉を短くするか、タグを減らしてみてください。">
              <Button variant="outline" onClick={() => update({ q: null, tag: null })}>条件をクリア</Button>
            </Notice>
          ) : view === 'calendar' ? (
            <SeedCalendar
              seeds={found}
              drafts={drafts}
              month={params.get('month')}
              day={params.get('day')}
              onChange={update}
            />
          ) : (
            <SeedList seeds={found} drafts={drafts} />
          )}
        </>
      )}
    </>
  )
}
