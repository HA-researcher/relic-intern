import type { ReactNode } from 'react'
import { Link, Navigate } from 'react-router'
import { useAuth } from '@/app/auth'
import { OwnWords } from '@/components/OwnWords'
import { Plant } from '@/components/Plant'
import { Button } from '@/components/ui/button'
import { MODE_COPY, useMode } from '@/lib/mode'
import type { Stage } from '@/lib/stage'
import { AuthForm } from './AuthForm'
import { BETA } from './pass'

/** サンプルデータの朝ランのタネ。答えと自己PRで同じ文を使い、言葉が書き換わらないことを見せる */
const ANSWER = '雨の日は部屋で筋トレに変えて、何もしない日を作らなかった'

const exampleOf = (flowerWhen: string): { stage: Stage; when: string; content: ReactNode }[] => [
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
    when: flowerWhen,
    content: (
      <p className="leading-loose">
        私の強みは、粘り強さです。私は、<OwnWords>「{ANSWER}」</OwnWords>という行動をとりました。
      </p>
    ),
  },
]

export function SignUpPage() {
  const { profile, signUp } = useAuth()
  const mode = useMode()
  if (profile) return <Navigate to="/" replace />
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-md content-center gap-8 px-5 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))] md:max-w-4xl md:grid-cols-2 md:items-center md:gap-16">
      <section>
        <p className="text-sm font-bold text-muted-foreground">タネノート{BETA && ' ベータ版・全機能無料'}</p>
        <h1 className="mt-1 text-2xl leading-snug font-bold">
          <span className="inline-block">何もしてない日なんて、</span>
          <span className="inline-block">なかった。</span>
        </h1>
        <p className="mt-3">{mode === 'esteem' ? MODE_COPY.esteem.catchcopy : '1日1問、1分。小さな経験が、自分の言葉のまま自己PRになる。'}</p>
        <h2 className="mt-6 border-b border-print pb-1 text-sm font-bold">たとえば、朝のランニング</h2>
        <ol>
          {exampleOf(mode === 'esteem' ? '数か月後の言葉の記録' : '数か月後の自己PR').map(({ stage, when, content }) => (
            <li key={stage} className="flex items-start gap-4 border-b py-4">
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
