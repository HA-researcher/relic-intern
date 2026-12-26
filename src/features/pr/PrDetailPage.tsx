import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { LoadError, Loading } from '@/components/LoadState'
import { OwnWords } from '@/components/OwnWords'
import { Button } from '@/components/ui/button'
import { useDeletePrDraft, usePrDrafts, useSeeds, useUpdatePrDraft } from '@/data/hooks'
import { copyText } from '@/lib/copyText'
import { seedTitle } from '@/lib/stage'
import { cn, countChars } from '@/lib/utils'
import { PR_KIND_LABEL, STYLE_LABEL, type PrDraft, type Seed } from '@/types'
import { joinSections, roleLabel, sourceSeed, splitQuotes, unusedAnswers } from './quotes'
import { RemakePanel } from './RemakePanel'
import { SectionEditor } from './SectionEditor'
import { UsedSeeds } from './UsedSeeds'

export function PrDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const seeds = useSeeds()
  const drafts = usePrDrafts()
  const remove = useDeletePrDraft()
  const draft = drafts.data?.find((d) => d.id === id)

  if (seeds.isError || drafts.isError)
    return <LoadError onRetry={() => { void seeds.refetch(); void drafts.refetch() }} />
  // 作った直後は一覧が古いことがあるので、取り直しが終わるまで「見つからない」と言わない
  if (!seeds.data || (!draft && (drafts.isFetching || !remove.isIdle))) return <Loading />
  if (!draft)
    return (
      <div className="grid justify-items-start gap-4">
        <h1 className="text-xl font-bold">この下書きは見つかりませんでした</h1>
        <Button asChild variant="outline"><Link to="/pr?view=drafts">下書きの一覧へ</Link></Button>
      </div>
    )

  return (
    <DraftView
      key={draft.id}
      draft={draft}
      seeds={draft.seed_ids.flatMap((seedId) => seeds.data.find((s) => s.id === seedId) ?? [])}
      onDelete={async () => {
        try {
          await remove.mutateAsync(draft.id)
          toast('下書きを削除しました')
          navigate('/pr?view=drafts', { replace: true })
        } catch {
          remove.reset()
          toast.error('削除できませんでした。もう一度お試しください。')
        }
      }}
    />
  )
}

function DraftView({ draft, seeds, onDelete }: { draft: PrDraft; seeds: Seed[]; onDelete: () => void }) {
  const update = useUpdatePrDraft()
  const [editing, setEditing] = useState<number | null>(null)
  const [remaking, setRemaking] = useState(false)
  const text = joinSections(draft.sections)
  const length = countChars(text)
  const over = length - draft.target_length
  const hasOwnWords = draft.sections.some((s) => splitQuotes(s.text, seeds).some((part) => part.quoted))

  const saveSection = async (index: number, value: string) => {
    const sections = value.trim()
      ? draft.sections.map((s, i) => (i === index ? { ...s, text: value } : s))
      : draft.sections.filter((_, i) => i !== index)
    try {
      await update.mutateAsync({ id: draft.id, patch: { sections } })
      setEditing(null)
    } catch {
      toast.error('保存できませんでした。もう一度お試しください。')
    }
  }

  const copy = () =>
    copyText(text, {
      done: '全文をコピーしました',
      failed: 'コピーできませんでした。文章を長押しして選んでください。',
    })

  return (
    <>
      <Link
        to="/pr?view=drafts"
        className="-ml-1 inline-flex min-h-11 items-center gap-1 rounded-md pr-2 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ChevronLeft aria-hidden className="size-4" />
        下書きの一覧
      </Link>
      <h1 className="text-2xl font-bold">
        {PR_KIND_LABEL[draft.kind]}
        {draft.strength && `「${draft.strength}」`}
      </h1>
      <p className="mt-1 text-sm break-words text-muted-foreground">
        {[draft.target_company, STYLE_LABEL[draft.writing_style]].filter(Boolean).join('、')}
      </p>

      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm">
          <OwnWords>蛍光ペン</OwnWords> はあなたの言葉
        </p>
        <p aria-live="polite" className={cn('text-sm', over > 0 && 'font-bold text-destructive')}>
          <span className="text-lg font-bold">{length}</span> / {draft.target_length}字
          {over > 0 && `（${over}字オーバー）`}
        </p>
      </div>

      {!hasOwnWords && seeds.some((s) => unusedAnswers(s, draft).length > 0) && (
        <p className="mt-3 leading-relaxed">
          この下書きには、まだあなたの言葉が入っていません。文字数の上限を増やして作り直すと、入ることがあります。
        </p>
      )}

      <div className="mt-3 divide-y border border-print px-4">
        {draft.sections.map((section, i) => {
          // タネが複数だと同じ見出しが並ぶので、どのタネの話かを添える
          const source = seeds.length > 1 ? sourceSeed(section.text, seeds) : undefined
          return editing === i ? (
            <SectionEditor
              key={i}
              section={section}
              otherLength={length - countChars(section.text)}
              limit={draft.target_length}
              removable={draft.sections.length > 1}
              saving={update.isPending}
              onCancel={() => setEditing(null)}
              onSave={(value) => saveSection(i, value)}
            />
          ) : (
            <section key={i} className="py-3">
              <div className="flex min-h-11 items-center justify-between gap-3">
                <h2 className="flex min-w-0 items-baseline gap-2 text-sm text-muted-foreground">
                  <span className="shrink-0 font-bold">{roleLabel(section.role)}</span>
                  {source && <span className="truncate">{seedTitle(source)}</span>}
                </h2>
                {editing === null && !remaking && (
                  <Button variant="ghost" className="-mr-3" onClick={() => setEditing(i)}>
                    直す<span className="sr-only">: {roleLabel(section.role)}</span>
                  </Button>
                )}
              </div>
              <p className="leading-loose break-words whitespace-pre-wrap">
                {splitQuotes(section.text, seeds).map((part, j) =>
                  part.quoted ? <OwnWords key={j}>{part.text}</OwnWords> : part.text,
                )}
              </p>
            </section>
          )
        })}
      </div>

      {remaking ? (
        <RemakePanel draft={draft} seeds={seeds} onClose={() => setRemaking(false)} />
      ) : (
        editing === null && (
          <div className="mt-6 grid gap-3">
            <Button size="lg" onClick={copy}>
              全文をコピーする
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" disabled={seeds.length === 0} onClick={() => setRemaking(true)}>
                作り直す
              </Button>
              <ConfirmDialog
                title="この下書きを削除しますか？"
                description="削除した下書きは元に戻せません。使ったタネは残ります。"
                action="削除する"
                outline
                onConfirm={onDelete}
              >
                <Button variant="outline" className="text-destructive hover:text-destructive">削除する</Button>
              </ConfirmDialog>
            </div>
          </div>
        )
      )}

      <UsedSeeds draft={draft} seeds={seeds} />
    </>
  )
}
