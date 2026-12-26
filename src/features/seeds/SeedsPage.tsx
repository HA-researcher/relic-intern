import { CalendarDays, List } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { usePrDrafts, useSeeds } from '@/data/hooks'
import { Notice } from './Notice'
import { SeedCalendar } from './SeedCalendar'
import { filterSeeds } from './seedFilter'
import { SeedList } from './SeedList'
import { SeedSearch } from './SeedSearch'
import { TagFilter } from './TagFilter'

const VIEWS = [
  { id: 'list', label: '一覧', icon: List },
  { id: 'calendar', label: 'カレンダー', icon: CalendarDays },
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
            {VIEWS.map(({ id, label, icon: Icon }) => (
              <ToggleGroupItem
                key={id}
                value={id}
                className="h-11 px-4 data-[state=on]:bg-secondary data-[state=on]:font-bold data-[state=on]:text-secondary-foreground"
              >
                <Icon aria-hidden />
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      </div>
      {seeds.length === 0 ? (
        <Notice title="最初のタネを植えましょう" text="1日1問に答えると、ここに経験が貯まっていきます。">
          <Button asChild size="lg" className="w-full sm:w-auto"><Link to="/">今日の1問に答える</Link></Button>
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
