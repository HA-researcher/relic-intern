import { Link, useSearchParams } from 'react-router'
import { LoadError, Loading } from '@/components/LoadState'
import { Plant } from '@/components/Plant'
import { Segments } from '@/components/Segments'
import { Button } from '@/components/ui/button'
import { usePrDrafts, useSeeds } from '@/data/hooks'
import { formatDate, toDateKey } from '@/lib/date'
import { useMode } from '@/lib/mode'
import { countChars } from '@/lib/utils'
import { PR_KIND_LABEL, type PrDraft } from '@/types'
import { joinSections } from './quotes'
import { WordsList } from './WordsList'

const VIEWS = [
  { id: 'words', label: '言葉' },
  { id: 'drafts', label: '自己PR' },
] as const

/** 就活モードでは下書きの一覧。自己肯定感モードでは言葉の記録を先に見せ、下書きは切り替えの先に置く */
export function PrListPage() {
  return useMode() === 'job' ? (
    <>
      <h1 className="text-2xl font-bold">自己PR</h1>
      <Drafts />
    </>
  ) : <WordsPage />
}

function WordsPage() {
  const { data: seeds, isError, refetch } = useSeeds()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'drafts' ? 'drafts' : 'words'
  if (isError) return <LoadError onRetry={refetch} />
  if (!seeds) return <Loading />
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">言葉の記録</h1>
        <Segments
          label="表示の切り替え"
          value={view}
          options={VIEWS}
          onChange={(v) => setParams(v === 'drafts' ? { view: v } : {}, { replace: true })}
          itemClassName="h-11 px-4"
        />
      </div>
      {view === 'drafts' ? <Drafts /> : <WordsList seeds={seeds} />}
    </>
  )
}

function Drafts() {
  const { data: drafts, isError, refetch } = usePrDrafts()
  if (isError) return <LoadError onRetry={refetch} />
  if (!drafts) return <Loading />

  return (
    <>
      {drafts.length === 0 ? (
        <div className="mt-10 grid justify-items-center gap-3 text-center">
          <Plant stage="bud" className="size-20" />
          <p className="font-bold">まだ下書きはありません</p>
          <p className="text-muted-foreground">強みを1つ選ぶと、これまでのタネから下書きを作れます。</p>
        </div>
      ) : (
        <ul className="mt-4 divide-y border-y">
          {drafts.map((draft) => <DraftCard key={draft.id} draft={draft} />)}
        </ul>
      )}
      <Button asChild size="lg" className="sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] mt-8 w-full md:bottom-6">
        <Link to="/pr/new">下書きを作る</Link>
      </Button>
    </>
  )
}

function DraftCard({ draft }: { draft: PrDraft }) {
  const text = joinSections(draft.sections)
  return (
    <li>
      <Link
        to={`/pr/${draft.id}`}
        className="group grid gap-2 rounded-md py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-bold underline-offset-4 group-hover:underline">{PR_KIND_LABEL[draft.kind]}</span>
          {draft.strength && <span className="border border-input px-2 text-sm">{draft.strength}</span>}
          {draft.target_company && <span className="text-sm break-all">{draft.target_company}</span>}
        </span>
        <span className="line-clamp-2 leading-relaxed">{text}</span>
        <span className="text-sm text-muted-foreground">
          {formatDate(toDateKey(new Date(draft.created_at)))}に作成　{countChars(text)} / {draft.target_length}字
        </span>
      </Link>
    </li>
  )
}
