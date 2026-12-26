import { useQuery } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { aiWriter } from '@/ai'
import type { DailyQuestion } from '@/ai/writer'
import { BgmButton } from '@/components/BgmButton'
import { LoadError, Loading } from '@/components/LoadState'
import { InAppBrowserNote } from '@/features/account/InAppBrowserNote'
import { useFlyWords } from '@/components/meadow/meadowContext'
import { RuledTextarea } from '@/components/RuledTextarea'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCreateAnswer, useCreateSeed, useSeeds } from '@/data/hooks'
import { analyticsAvailable, track } from '@/lib/analytics'
import { useCopy } from '@/lib/copy'
import { formatDate, journalToday } from '@/lib/date'
import { useMode } from '@/lib/mode'
import { missingStars, seedTitle } from '@/lib/stage'
import { STARS, type Seed } from '@/types'
import { hasMemoDraft, readComposer, saveComposer, type AnswerDraft } from './composer'
import { Guide } from './Guide'
import { Actions, PageStrip, Screen } from './parts'
import { excerpt } from './words'

export function TodayPage() {
  const { data: seeds, isError, refetch } = useSeeds()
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
    <Screen meadow>
      <PageStrip left={formatDate(today)} right={`貯まったタネ ${seeds.length}`} />
      <BgmButton className="-mr-5 self-end" />
      {/* 保存中は、達成画面へ移るまで回答欄のままにする */}
      {answered && !saving ? (
        <Answered seeds={seeds} today={today} />
      ) : resting ? (
        <Resting count={seeds.length} onBack={() => rest(false)} />
      ) : (
        <Ask seeds={seeds} today={today} saving={saving} setSaving={setSaving} onRest={() => rest(true)} />
      )}
      {!saving && <Guide auto={seeds.length > 0 && !answered} />}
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
  const mode = useMode()
  const fly = useFlyWords()
  const field = useRef<HTMLTextAreaElement>(null)
  const createSeed = useCreateSeed()
  const createAnswer = useCreateAnswer()
  const [draft, setDraft] = useState(() => readComposer().answer)
  const [switching, setSwitching] = useState(false)
  const [newcomer] = useState(seeds.length === 0)

  // 前の日や、モードを切り替える前の書きかけは、文章があるときだけ引き継ぐ
  const fresh = draft?.date === today && (draft.mode ?? 'job') === mode
  const kept = draft && (fresh || draft.body.trim()) && isOpen(draft.question, seeds) ? draft : null
  const first = useQuery({
    queryKey: ['daily-question', mode, today, seeds.map((s) => s.id + missingStars(s).join()).join('|')],
    queryFn: () => aiWriter.nextQuestion(seeds, today, mode),
    enabled: !kept,
    staleTime: Infinity,
  })
  const question = kept?.question ?? first.data
  const body = draft?.body ?? ''

  const update = (next: AnswerDraft | undefined) => {
    setDraft(next)
    saveComposer({ answer: next })
  }
  const current = (q: DailyQuestion): AnswerDraft => kept ?? { date: today, question: q, body, mode, skipped: [] }

  async function another(q: DailyQuestion) {
    setSwitching(true)
    try {
      // ひと回りしたら、最初のタネに戻る
      const skipped = q.seed_id ? [...current(q).skipped, q.seed_id] : []
      const next = await aiWriter.nextQuestion(seeds.filter((s) => !skipped.includes(s.id)), today, mode)
      update({ ...current(q), question: next, mode, skipped })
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
      track('answer_saved', { deepening: q.seed_id !== null })
      saveComposer({ answer: undefined })
      if (field.current) fly(field.current, body, seed_id)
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
  const hint = question.hint ?? STARS.find((s) => s.id === question.star)?.hint
  return (
    <>
      <h1 className={newcomer ? 'mt-3 font-note text-2xl font-semibold' : 'sr-only'}>
        {newcomer
          ? <><span className="inline-block">何もしてない日なんて、</span><span className="inline-block">なかった。</span></>
          : '今日の1問'}
      </h1>
      {newcomer && <InAppBrowserNote compact />}
      <div data-guide="question" className="mt-5">
        <p className="text-xl leading-relaxed font-bold [word-break:auto-phrase] md:text-2xl md:leading-relaxed" id="question" aria-live="polite">
          {question.question}
        </p>
        {source && <p className="mt-2 text-sm text-muted-foreground">{formatDate(source.occurred_on)}のタネから</p>}

        <RuledTextarea
          ref={field}
          aria-labelledby="question"
          className="mt-3 min-h-30 font-note text-xl font-semibold"
          placeholder={hint}
          value={body}
          disabled={saving}
          onChange={(e) => update({ ...current(question), body: e.target.value })}
        />
      </div>
      <div data-guide="skip" className="mt-2 -mx-5 flex flex-wrap justify-between">
        <Button variant="ghost" disabled={saving || switching} onClick={() => void another(question)}>
          別の質問にする
        </Button>
        <Button variant="ghost" disabled={saving} onClick={onRest}>
          今日は休む
        </Button>
      </div>

      <Actions>
        <Button size="lg" disabled={!body.trim() || saving || switching} onClick={() => void save(question)}>
          {saving ? '残しています…' : 'この言葉を残す'}
        </Button>
        {/* 保存中にタネが1つ増えても、花が咲く画面へ移るまで差し替えない */}
        {newcomer ? <FirstNote /> : <MemoLinks seeds={seeds} />}
      </Actions>
    </>
  )
}

/** 登録画面を通らずに始めた人へ、書く前に知らせておくこと */
function FirstNote() {
  return (
    <p className="mt-1 text-sm leading-relaxed">
      記録は、このブラウザの中だけに残ります。
      {analyticsAvailable && '使われ方を Google アナリティクスで計測しますが、書いた内容は送りません。設定で止められます。'}
      <Link to="/privacy" className="inline-flex min-h-11 items-center underline decoration-print underline-offset-[6px]">プライバシーポリシー</Link>
    </p>
  )
}

function Resting({ count, onBack }: { count: number; onBack: () => void }) {
  return (
    <>
      <div className="pt-6">
        <h1 className="text-2xl font-bold">今日はお休み</h1>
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
  const copy = useCopy()
  const answers = seeds.flatMap((seed) =>
    seed.answers.filter((a) => a.answered_on === today).map((answer) => ({ seed, answer })))
  return (
    <>
      <h1 className="mt-5 text-xl font-bold">{copy.answered}</h1>
      <ul className="mt-4 divide-y">
        {answers.map(({ seed, answer }) => (
          <li key={answer.id}>
            <Link
              to={`/seeds/${seed.id}`}
              className="block py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <p className="text-sm text-muted-foreground">{answer.question}</p>
              <p className="ruled mt-1 px-1 font-note text-xl font-semibold break-words whitespace-pre-wrap">{answer.body}</p>
              <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                <span className="min-w-0 truncate">{seedTitle(seed)}</span>
              </p>
            </Link>
          </li>
        ))}
      </ul>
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
      <Button asChild variant="ghost" className="-mx-5 self-start">
        <Link to="/memo">
          {hasMemoDraft(memo) ? '書きかけのメモを続ける' : '単語だけメモする'}
        </Link>
      </Button>
      {reviewing && (
        <Button asChild variant="ghost" className="-mx-5 self-start">
          <Link to={`/seeds/${reviewing.id}/review`}>
            <span className="min-w-0 truncate">確認の途中：{seedTitle(reviewing)}</span>
          </Link>
        </Button>
      )}
    </div>
  )
}
