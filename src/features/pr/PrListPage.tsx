import { Link } from 'react-router'
import { LoadError, Loading } from '@/components/LoadState'
import { Plant } from '@/components/Plant'
import { Button } from '@/components/ui/button'
import { usePrDrafts } from '@/data/hooks'
import { formatDate, toDateKey } from '@/lib/date'
import { MODE_COPY, useMode } from '@/lib/mode'
import { countChars } from '@/lib/utils'
import { PR_KIND_LABEL, type PrDraft } from '@/types'
import { joinSections } from './quotes'

export function PrListPage() {
  const { data: drafts, isError, refetch } = usePrDrafts()
  const copy = MODE_COPY[useMode()]
  if (isError) return <LoadError onRetry={refetch} />
  if (!drafts) return <Loading />

  return (
    <>
      <h1 className="text-2xl font-bold">{copy.prTitle}</h1>
      {drafts.length === 0 ? (
        <div className="mt-10 grid justify-items-center gap-3 text-center">
          <Plant stage="bud" className="size-20" />
          <p className="font-bold">まだ下書きはありません</p>
          <p className="text-muted-foreground">{copy.prEmpty}</p>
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
