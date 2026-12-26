import type { ReactNode } from 'react'
import { Link, Navigate } from 'react-router'
import { isNewcomer, useAuth } from '@/app/auth'
import { OwnWords } from '@/components/OwnWords'
import { Plant } from '@/components/Plant'
import { Button } from '@/components/ui/button'
import { useCopy } from '@/lib/copy'
import { useMode, type Mode } from '@/lib/mode'
import type { Stage } from '@/lib/stage'
import { AuthForm } from './AuthForm'
import { BETA } from './pass'

/** サンプルデータの朝ランのタネ。答えと自己PRで同じ文を使い、言葉が書き換わらないことを見せる */
const ANSWER = '雨の日は部屋で筋トレに変えて、何もしない日を作らなかった'

interface Step { stage: Stage; when: string; content: ReactNode }

const JOB_STEPS: Step[] = [
  { stage: 'seed', when: 'ある夜のメモ', content: <p className="font-note text-lg font-semibold">朝ラン、30日目、雨の日は筋トレ</p> },
  {
    stage: 'sprout',
    when: '次の日の1問',
    content: (
      <>
        <p>あなたは、どう動きましたか？</p>
        <p className="mt-1 font-note text-lg font-semibold">{ANSWER}</p>
      </>
    ),
  },
  {
    stage: 'flower',
    when: '数か月後の自己PR',
    content: (
      <p className="leading-loose">
        私の強みは、粘り強さです。私は、<OwnWords>「{ANSWER}」</OwnWords>という行動をとりました。
      </p>
    ),
  },
]

const ESTEEM_STEPS: Step[] = [
  { stage: 'seed', when: '夜、アプリを開く', content: <p className="text-balance [word-break:auto-phrase]">今日、小さくてもできたことは何ですか？</p> },
  { stage: 'flower', when: '1分後', content: <p className="font-note text-lg font-semibold">洗たくだけは、した</p> },
  { stage: 'flower', when: 'ひと月後', content: <p>花畑に花が増え、書いた言葉をそのまま読み返せます。自己PRの下書きにも使えます。</p> },
]

const EXAMPLE: Record<Mode, { heading: string; steps: Step[] }> = {
  esteem: { heading: 'たとえば、なにもしてないと思った日', steps: ESTEEM_STEPS },
  job: { heading: 'たとえば、朝のランニング', steps: JOB_STEPS },
}

export function SignUpPage() {
  const { profile, signUp } = useAuth()
  const copy = useCopy()
  const example = EXAMPLE[useMode()]
  // はじめての人は、登録より先に1問に答えてもらう
  if (profile || isNewcomer()) return <Navigate to="/" replace />
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-md content-center gap-8 px-5 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))] md:max-w-4xl md:grid-cols-2 md:items-center md:gap-16">
      <section>
        <p className="text-sm font-bold text-muted-foreground">タネノート{BETA && ' ベータ版・全機能無料'}</p>
        <h1 className="mt-1 text-2xl leading-snug font-bold">
          <span className="inline-block">何もしてない日なんて、</span>
          <span className="inline-block">なかった。</span>
        </h1>
        <p className="mt-3 text-balance [word-break:auto-phrase]">{copy.signUpLead}</p>
        <h2 className="mt-6 border-b border-print pb-1 text-sm font-bold">{example.heading}</h2>
        <ol>
          {example.steps.map(({ stage, when, content }) => (
            <li key={when} className="flex items-start gap-4 border-b py-4">
              <Plant stage={stage} className="size-12 shrink-0" />
              <div className="min-w-0">
                <h3 className="mb-1 text-sm text-muted-foreground">{when}</h3>
                {content}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section aria-label="新規登録" className="grid gap-4">
        <AuthForm mode="signup" onSubmit={({ name, email, password }) => signUp(name, email, password)}>
          <Button asChild variant="ghost">
            <Link to="/login">登録済みの方はログイン</Link>
          </Button>
          <Button asChild variant="ghost"><Link to="/privacy">プライバシーポリシー</Link></Button>
        </AuthForm>
      </section>
    </main>
  )
}
