import { useQuery } from '@tanstack/react-query'
import { ChevronRight, Moon, PenLine, Shuffle } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { aiWriter } from '@/ai'
import type { DailyQuestion } from '@/ai/writer'
import { Landscape } from '@/components/Landscape'
import { LoadError, Loading } from '@/components/LoadState'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useCreateAnswer, useCreateSeed, usePrDrafts, useSeeds } from '@/data/hooks'
import { formatDate, journalToday } from '@/lib/date'
import { missingStars, seedTitle, stageOf } from '@/lib/stage'
import { cn } from '@/lib/utils'
import { STARS, type Seed } from '@/types'
import { hasMemoDraft, readComposer, saveComposer, type AnswerDraft } from './composer'
import { Actions, SCENE, Screen } from './parts'
import { excerpt } from './words'

export function TodayPage() {
  const { data: seeds, isError, refetch } = useSeeds()
  const { data: drafts = [] } = usePrDrafts()
  const today = journalToday()
  const [resting, setResting] = useState(() => readComposer().restedOn === today)
  const [saving, setSaving] = useState(false)

  if (!seeds) {
    return isError
      ? <LoadError message="タネを読み込めませんでした。" onRetry={() => void refetch()} />
      : <Loading />
  }

  const rest = (on: boolean) => {
    saveComposer({ restedOn: on ? today : undefined })
    setResting(on)
  }
  const answered = seeds.some((s) => s.answers.some((a) => a.answered_on === today))

  return (
    <Screen>
      <Landscape stages={seeds.map((s) => stageOf(s, drafts))} className={cn(SCENE, 'h-36 md:h-44')} />
      <p className="mt-4 text-sm text-muted-foreground">{formatDate(today)}</p>
      {/* 保存中は、達成画面へ移るまで回答欄のままにする */}
      {answered && !saving ? (
        <Answered seeds={seeds} today={today} />
      ) : resting ? (
        <Resting count={seeds.length} onBack={() => rest(false)} />
      ) : (
        <Ask seeds={seeds} today={today} saving={saving} setSaving={setSaving} onRest={() => rest(true)} />
      )}
    </Screen>
  )
}

/** 書きかけの質問が、まだ答えられる状態か（タネの削除や、別の画面での回答がありうる） */
function isOpen({ seed_id, star }: DailyQuestion, seeds: Seed[]) {
  if (seed_id === null) return true
  const seed = seeds.find((s) => s.id === seed_id)
  return !!seed && missingStars(seed).includes(star)
}

function Ask({ seeds, today, saving, setSaving, onRest }: {
  seeds: Seed[]
  today: string
  saving: boolean
  setSaving: (v: boolean) => void
  onRest: () => void
}) {
  const navigate = useNavigate()
  const createSeed = useCreateSeed()
  const createAnswer = useCreateAnswer()
  const [draft, setDraft] = useState(() => readComposer().answer)
  const [switching, setSwitching] = useState(false)

  // 前の日の書きかけは、文章があるときだけ引き継ぐ
  const kept = draft && (draft.date === today || draft.body.trim()) && isOpen(draft.question, seeds) ? draft : null
  const first = useQuery({
    queryKey: ['daily-question', today, seeds.map((s) => s.id + missingStars(s).join()).join('|')],
    queryFn: () => aiWriter.nextQuestion(seeds, today),
    enabled: !kept,
    staleTime: Infinity,
  })
  const question = kept?.question ?? first.data
  const body = draft?.body ?? ''

  const update = (next: AnswerDraft | undefined) => {
    setDraft(next)
    saveComposer({ answer: next })
  }
  const current = (q: DailyQuestion): AnswerDraft => kept ?? { date: today, question: q, body, skipped: [] }

  async function another(q: DailyQuestion) {
    setSwitching(true)
    try {
      // ひと回りしたら、最初のタネに戻る
      const skipped = q.seed_id ? [...current(q).skipped, q.seed_id] : []
      const next = await aiWriter.nextQuestion(seeds.filter((s) => !skipped.includes(s.id)), today)
      update({ ...current(q), question: next, skipped })
    } catch {
      toast.error('質問を変えられませんでした。もう一度お試しください。')
    } finally {
      setSwitching(false)
    }
  }

  async function save(q: DailyQuestion) {
    setSaving(true)
    let draft = current(q)
    try {
      let { seed_id } = q
      if (!seed_id) {
        const seed = await createSeed.mutateAsync({ occurred_on: draft.date, memos: [excerpt(body)], aspects: [] })
        seed_id = seed.id
        // 回答の保存だけ失敗しても、やり直しでタネが二重にならないようにする
        draft = { ...draft, question: { ...q, seed_id } }
        update(draft)
      }
      await createAnswer.mutateAsync({ seed_id, star: q.star, question: q.question, body, answered_on: today })
      saveComposer({ answer: undefined })
      void navigate(`/seeds/${seed_id}/planted`)
    } catch {
      setSaving(false)
      toast.error('保存できませんでした。書いた文章は残っています。')
    }
  }

  if (!question) {
    return first.isError ? (
      <div className="mt-4 space-y-4">
        <LoadError message="今日の質問を用意できませんでした。" onRetry={() => void first.refetch()} />
        <MemoLinks seeds={seeds} />
      </div>
    ) : (
      <Skeleton role="status" aria-label="質問を考えています" className="mt-4 h-40 w-full" />
    )
  }

  const source = seeds.find((s) => s.id === question.seed_id)
  const hint = STARS.find((s) => s.id === question.star)?.hint
  return (
    <>
      <h1 className="text-sm text-muted-foreground">今日の1問</h1>
      <p className="mt-4 text-2xl leading-relaxed font-bold text-balance [word-break:auto-phrase] md:text-3xl md:leading-relaxed" id="question" aria-live="polite">
        {question.question}
      </p>
      {source && <p className="mt-2 text-sm text-muted-foreground">{formatDate(source.occurred_on)}のタネから</p>}

      <Textarea
        aria-labelledby="question"
        aria-describedby="answer-note"
        className="mt-5 min-h-28 bg-card p-4 font-note text-lg leading-relaxed"
        placeholder={hint}
        value={body}
        disabled={saving}
        onChange={(e) => update({ ...current(question), body: e.target.value })}
      />
      <p id="answer-note" className="mt-2 text-sm text-muted-foreground">
        一言でも大丈夫。あなたの言葉のまま残します。
      </p>
      <div className="mt-2 flex flex-wrap justify-between">
        <Button variant="ghost" disabled={saving || switching} onClick={() => void another(question)}>
          <Shuffle aria-hidden />
          別の質問にする
        </Button>
        <Button variant="ghost" disabled={saving} onClick={onRest}>
          <Moon aria-hidden />
          今日は休む
        </Button>
      </div>

      <div className="mt-2"><MemoLinks seeds={seeds} /></div>
      <Actions>
        <Button size="lg" disabled={!body.trim() || saving || switching} onClick={() => void save(question)}>
          {saving ? '残しています…' : 'この言葉を残す'}
        </Button>
      </Actions>
    </>
  )
}

function Resting({ count, onBack }: { count: number; onBack: () => void }) {
  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
        <h1 className="text-2xl font-bold">今日はゆっくり休みましょう</h1>
        <p className="mt-2 text-balance text-muted-foreground">
          {count ? `これまでの${count}個のタネは、そのまま残っています。` : '書きたくなった日に、始めれば大丈夫です。'}
        </p>
      </div>
      <Actions>
        <Button size="lg" variant="secondary" onClick={onBack}>やっぱり答える</Button>
      </Actions>
    </>
  )
}

function Answered({ seeds, today }: { seeds: Seed[]; today: string }) {
  const answers = seeds.flatMap((seed) =>
    seed.answers.filter((a) => a.answered_on === today).map((answer) => ({ seed, answer })))
  return (
    <>
      <h1 className="mt-1 text-2xl font-bold">今日の1問に答えました</h1>
      <ul className="mt-4 divide-y">
        {answers.map(({ seed, answer }) => (
          <li key={answer.id}>
            <Link
              to={`/seeds/${seed.id}`}
              className="block py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <p className="text-sm text-muted-foreground">{answer.question}</p>
              <p className="mt-2 rounded-xl bg-accent px-4 py-3 font-note text-lg leading-relaxed break-words whitespace-pre-wrap">{answer.body}</p>
              <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                <span className="min-w-0 truncate">{seedTitle(seed)}</span>
                <ChevronRight aria-hidden className="size-4 shrink-0" />
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-muted-foreground">
        ほかにも残したいことがあれば、単語だけメモしておけます。明日からの質問が、その続きを聞きます。
      </p>
      <Actions><MemoLinks seeds={seeds} /></Actions>
    </>
  )
}

/** 単語メモへの入口。書きかけがあれば続きへ案内する */
function MemoLinks({ seeds }: { seeds: Seed[] }) {
  const { memo, reviews = {} } = readComposer()
  const reviewing = seeds.find((s) => s.id in reviews)
  return (
    <div className="flex flex-col gap-2">
      <Button asChild variant="outline" className="justify-between">
        <Link to="/memo">
          <span className="flex items-center gap-2">
            <PenLine aria-hidden />
            {hasMemoDraft(memo) ? '書きかけのメモを続ける' : '今日のことを単語でメモする'}
          </span>
          <ChevronRight aria-hidden />
        </Link>
      </Button>
      {reviewing && (
        <Button asChild variant="outline" className="justify-between">
          <Link to={`/seeds/${reviewing.id}/review`}>
            <span className="min-w-0 truncate">確認の途中：{seedTitle(reviewing)}</span>
            <ChevronRight aria-hidden />
          </Link>
        </Button>
      )}
    </div>
  )
}
