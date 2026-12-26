import { RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { aiWriter } from '@/ai'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useUpdateSeed } from '@/data/hooks'
import { formatDate } from '@/lib/date'
import { seedTitle } from '@/lib/stage'
import { PRESET_TAGS, type Seed } from '@/types'
import { readComposer, saveReview, type ReviewDraft } from './composer'
import { Actions, Screen, WithSeed } from './parts'

const UNDO_TOAST = 'review-undo'

export function ReviewPage() {
  const { id } = useParams()
  return <WithSeed id={id}>{(seed) => <Review key={seed.id} seed={seed} />}</WithSeed>
}

/** 書きかけ → 保存済みの文章 の順に使う。どちらもなければ AI が作る */
function initialDraft(seed: Seed): ReviewDraft | null {
  const saved = readComposer().reviews?.[seed.id]
  if (saved) return saved
  return seed.body ? { title: seedTitle(seed), body: seed.body, tags: seed.tags, attempt: 0 } : null
}

function Review({ seed }: { seed: Seed }) {
  const navigate = useNavigate()
  const updateSeed = useUpdateSeed()
  const [draft, setDraft] = useState(() => initialDraft(seed))
  /** 生成の依頼。新しいオブジェクトを入れるたびに、もう一度生成する */
  const [job, setJob] = useState(() => (draft ? null : { attempt: 0 }))
  const [failed, setFailed] = useState(false)
  const [checked, setChecked] = useState(false)
  const [saving, setSaving] = useState(false)

  const update = (next: ReviewDraft) => {
    setDraft(next)
    saveReview(seed.id, next)
  }

  useEffect(() => {
    if (!job) return
    let active = true
    aiWriter.reflect(seed, job.attempt).then(
      (result) => {
        if (!active) return
        update({ ...result, attempt: job.attempt })
        setJob(null)
        if (draft) {
          toast('文章を作り直しました', { id: UNDO_TOAST, action: { label: '元に戻す', onClick: () => update(draft) } })
        }
      },
      () => active && setFailed(true),
    )
    return () => { active = false }
    // 依頼したときの内容で1回だけ生成する
    // oxlint-disable-next-line react/exhaustive-deps
  }, [job])

  // 画面を離れたあとに「元に戻す」で書きかけが復活しないようにする
  useEffect(() => () => void toast.dismiss(UNDO_TOAST), [])

  const generate = (attempt: number) => {
    setFailed(false)
    setJob({ attempt })
  }

  async function save({ title, body, tags }: ReviewDraft) {
    setChecked(true)
    if (!title.trim() || !body.trim()) {
      return document.getElementById(title.trim() ? 'review-body' : 'review-title')?.focus()
    }
    setSaving(true)
    toast.dismiss(UNDO_TOAST)
    try {
      await updateSeed.mutateAsync({ id: seed.id, patch: { title: title.trim(), body, tags } })
      saveReview(seed.id, undefined)
      void navigate(`/seeds/${seed.id}/planted`, { replace: true })
    } catch {
      setSaving(false)
      toast.error('保存できませんでした。文章は残っています。')
    }
  }

  const header = (
    <>
      <p className="text-sm text-muted-foreground">{formatDate(seed.occurred_on)}</p>
      <h1 className="mt-1 text-2xl font-bold">文章を確認する</h1>
    </>
  )

  if (job && !failed) {
    return (
      <Screen>
        {header}
        <p role="status" className="mt-6 text-muted-foreground">あなたの言葉を、文章に整えています…</p>
        <Skeleton className="mt-4 h-12 w-full" />
        <Skeleton className="mt-4 h-48 w-full" />
        <SourceWords seed={seed} />
      </Screen>
    )
  }

  if (!draft) {
    return (
      <Screen>
        {header}
        <div role="alert" className="mt-6 rounded-2xl bg-card p-5">
          <p className="font-bold">文章を作れませんでした</p>
          <p className="mt-1 text-muted-foreground">メモは保存してあるので、消えていません。</p>
        </div>
        <SourceWords seed={seed} />
        <Actions>
          <Button size="lg" onClick={() => generate(job?.attempt ?? 0)}>もう一度作る</Button>
          <Button
            variant="secondary"
            onClick={() => {
              setJob(null)
              setFailed(false)
              update({ title: seedTitle(seed), body: '', tags: [], attempt: 0 })
            }}
          >
            自分で書く
          </Button>
          <Button asChild variant="ghost"><Link to={`/seeds/${seed.id}/planted`} replace>メモのまま残す</Link></Button>
        </Actions>
      </Screen>
    )
  }

  const tagOptions = [...new Set([...PRESET_TAGS, ...seed.tags, ...draft.tags])]
  const noTitle = checked && !draft.title.trim()
  const noBody = checked && !draft.body.trim()
  return (
    <Screen>
      {header}
      <p className="mt-2 text-muted-foreground">違うところは、自分の言葉に直してください。</p>
      {failed && (
        <p role="alert" className="mt-4 rounded-2xl bg-card p-4 text-sm text-destructive">
          作り直せませんでした。前の文章はそのまま残っています。
        </p>
      )}

      <Label htmlFor="review-title" className="mt-6 text-base">タイトル</Label>
      <Input
        id="review-title"
        className="mt-2 bg-card font-note"
        value={draft.title}
        disabled={saving}
        aria-invalid={noTitle}
        aria-describedby={noTitle ? 'title-error' : undefined}
        onChange={(e) => update({ ...draft, title: e.target.value })}
      />
      {noTitle && <p id="title-error" role="alert" className="mt-2 text-sm text-destructive">タイトルを書いてください。</p>}

      <Label htmlFor="review-body" className="mt-6 text-base">ふり返り</Label>
      <Textarea
        id="review-body"
        className="mt-2 min-h-48 bg-card p-4 font-note leading-loose"
        value={draft.body}
        disabled={saving}
        aria-invalid={noBody}
        aria-describedby={noBody ? 'body-error' : undefined}
        onChange={(e) => update({ ...draft, body: e.target.value })}
      />
      {noBody && <p id="body-error" role="alert" className="mt-2 text-sm text-destructive">ふり返りを書いてください。</p>}
      <Button variant="ghost" className="mt-2 self-start" disabled={saving} onClick={() => generate(draft.attempt + 1)}>
        <RefreshCw aria-hidden />
        作り直す
      </Button>

      <SourceWords seed={seed} />

      <h2 id="tags" className="mt-8 font-bold">この経験で見える強み</h2>
      <p className="mt-1 text-sm text-muted-foreground">自己PRを作るとき、この強みから探せます。</p>
      <ToggleGroup
        type="multiple"
        variant="outline"
        spacing={2}
        aria-labelledby="tags"
        className="mt-3 w-full flex-wrap"
        disabled={saving}
        value={draft.tags}
        onValueChange={(tags) => update({ ...draft, tags })}
      >
        {tagOptions.map((tag) => (
          <ToggleGroupItem
            key={tag}
            value={tag}
            className="h-11 rounded-full px-4 shadow-none data-[state=on]:border-foreground data-[state=on]:bg-secondary data-[state=on]:font-bold data-[state=on]:text-secondary-foreground"
          >
            {tag}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <Actions>
        <Button size="lg" disabled={saving} onClick={() => void save(draft)}>
          {saving ? '保存しています…' : 'この内容で保存する'}
        </Button>
      </Actions>
    </Screen>
  )
}

/** 見比べられるように、本人の言葉を原文のまま出す */
function SourceWords({ seed }: { seed: Seed }) {
  return (
    <section aria-labelledby="source" className="mt-6">
      <h2 id="source" className="text-sm font-bold text-muted-foreground">あなたが書いた言葉</h2>
      <p className="mt-2 rounded-xl bg-accent px-4 py-2 font-note break-words">{seed.memos.join('、')}</p>
      {seed.answers.map((a) => (
        <p key={a.id} className="mt-2 rounded-xl bg-accent px-4 py-2 font-note break-words whitespace-pre-wrap">{a.body}</p>
      ))}
    </section>
  )
}
