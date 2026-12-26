import { ChevronLeft, Copy, Pencil, RefreshCw, Trash2 } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { aiWriter } from '@/ai'
import { LoadError, Loading } from '@/components/LoadState'
import { OwnWords } from '@/components/OwnWords'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useDeletePrDraft, usePrDrafts, useSeeds, useUpdatePrDraft } from '@/data/hooks'
import { seedTitle } from '@/lib/stage'
import { cn, countChars } from '@/lib/utils'
import {
  PR_KIND_LABEL, STARS, STYLE_LABEL,
  type PrConditions, type PrDraft, type PrSection, type PrSectionRole, type Seed,
} from '@/types'
import { ConditionFields, StarGap } from './parts'
import { joinSections, sourceSeed, splitQuotes, unusedAnswers } from './quotes'

const roleLabel = (role: PrSectionRole) =>
  role === 'opening' ? '書き出し' : role === 'closing' ? '結び' : STARS.find((s) => s.id === role)!.label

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
        <Button asChild variant="outline"><Link to="/pr">下書きの一覧へ</Link></Button>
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
          navigate('/pr', { replace: true })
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

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('全文をコピーしました')
    } catch {
      toast.error('コピーできませんでした。文章を長押しして選んでください。')
    }
  }

  return (
    <>
      <Link
        to="/pr"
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
          <OwnWords>この下地</OwnWords> はあなたの言葉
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

      <div className="mt-3 divide-y rounded-2xl border bg-card px-4">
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
                    <Pencil aria-hidden />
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
              <Copy aria-hidden />
              全文をコピーする
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" disabled={seeds.length === 0} onClick={() => setRemaking(true)}>
                <RefreshCw aria-hidden />
                作り直す
              </Button>
              <DeleteButton onDelete={onDelete} />
            </div>
          </div>
        )
      )}

      <UsedSeeds draft={draft} seeds={seeds} />
    </>
  )
}

function SectionEditor({ section, otherLength, limit, removable, saving, onCancel, onSave }: {
  section: PrSection
  otherLength: number
  limit: number
  removable: boolean
  saving: boolean
  onCancel: () => void
  onSave: (value: string) => void
}) {
  const id = useId()
  const [value, setValue] = useState(section.text)
  const total = otherLength + countChars(value)
  const blank = !value.trim()
  return (
    <section className="grid gap-3 py-4">
      <label htmlFor={id} className="text-sm font-bold text-muted-foreground">{roleLabel(section.role)}</label>
      <Textarea id={id} autoFocus value={value} onChange={(e) => setValue(e.target.value)} className="min-h-32 leading-relaxed" />
      <p className={cn('text-sm text-muted-foreground', total > limit && 'font-bold text-destructive')}>
        {blank && removable ? '空のまま保存すると、この段落を消します' : `全体で ${total} / ${limit}字`}
      </p>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onCancel}>やめる</Button>
        <Button disabled={saving || (blank && !removable)} onClick={() => onSave(value)}>保存する</Button>
      </div>
    </section>
  )
}

function RemakePanel({ draft, seeds, onClose }: { draft: PrDraft; seeds: Seed[]; onClose: () => void }) {
  const update = useUpdatePrDraft()
  const attempt = useRef(0)
  const [busy, setBusy] = useState(false)
  const [conditions, setConditions] = useState<PrConditions>({
    kind: draft.kind,
    target_length: draft.target_length,
    strength: draft.strength,
    target_company: draft.target_company,
    writing_style: draft.writing_style,
  })

  const remake = async () => {
    setBusy(true)
    try {
      const next = { ...conditions, target_company: conditions.target_company?.trim() || null }
      const before = joinSections(draft.sections)
      let sections = await aiWriter.writePr(seeds, next, ++attempt.current)
      // 何回目の作り直しかは保存していないので、いまと同じ文章になったらもう一度だけ作る
      if (joinSections(sections) === before) sections = await aiWriter.writePr(seeds, next, ++attempt.current)
      await update.mutateAsync({ id: draft.id, patch: { ...next, sections } })
      toast.success('下書きを作り直しました')
      onClose()
      window.scrollTo({ top: 0 })
    } catch {
      toast.error('作り直せませんでした。いまの下書きはそのまま残っています。')
      setBusy(false)
    }
  }

  return (
    <section className="mt-6 grid gap-5 rounded-2xl border bg-card p-4">
      <div>
        <h2 className="text-lg font-bold">条件を決めて作り直す</h2>
        <p className="mt-1 text-sm text-muted-foreground">いまの文章は、直したところも含めて新しい文章に置きかわります。</p>
      </div>
      <ConditionFields value={conditions} onChange={setConditions} />
      <div className="grid gap-3">
        <Button size="lg" disabled={busy} onClick={remake}>{busy ? '作り直しています…' : 'この条件で作り直す'}</Button>
        <Button variant="ghost" disabled={busy} onClick={onClose}>やめる</Button>
      </div>
    </section>
  )
}

function DeleteButton({ onDelete }: { onDelete: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="text-destructive hover:text-destructive">
          <Trash2 aria-hidden />
          削除する
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>この下書きを削除しますか？</AlertDialogTitle>
          <AlertDialogDescription>削除した下書きは元に戻せません。使ったタネは残ります。</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>やめる</AlertDialogCancel>
          <AlertDialogAction variant="outline" className="text-destructive hover:text-destructive" onClick={onDelete}>
            削除する
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function UsedSeeds({ draft, seeds }: { draft: PrDraft; seeds: Seed[] }) {
  return (
    <section className="mt-10">
      <h2 className="text-lg font-bold">使ったタネ</h2>
      {seeds.length === 0 && (
        <p className="mt-2 text-sm text-muted-foreground">使ったタネは削除されています。文章は残りますが、作り直しはできません。</p>
      )}
      <ul className="mt-3 divide-y border-y">
        {seeds.map((seed) => {
          const unused = unusedAnswers(seed, draft)
          return (
            <li key={seed.id} className="py-3">
              <Link
                to={`/seeds/${seed.id}`}
                className="flex min-h-11 items-center rounded-md font-bold underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                {seedTitle(seed)}
              </Link>
              {unused.length > 0 && (
                <div className="pb-2 text-sm">
                  <p className="text-muted-foreground">この下書きに入っていない言葉</p>
                  <ul className="mt-1 grid gap-1 leading-loose">
                    {unused.map((a) => <li key={a.id} className="whitespace-pre-wrap"><OwnWords>{a.body}</OwnWords></li>)}
                  </ul>
                </div>
              )}
              <StarGap seed={seed} />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
