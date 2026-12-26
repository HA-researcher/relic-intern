import { Link, Navigate } from 'react-router'
import { useAuth } from '@/app/auth'
import { Plant } from '@/components/Plant'
import { Button } from '@/components/ui/button'
import type { Stage } from '@/lib/stage'
import { AuthForm } from './AuthForm'

const STEPS: { stage: Stage; title: string; text: string }[] = [
  { stage: 'seed', title: '1日1問に答える', text: '寝る前の1分で、今日の経験を短く書く。' },
  { stage: 'sprout', title: '経験がタネとして育つ', text: '質問に答えるほど、状況・課題・行動・結果がそろっていく。' },
  { stage: 'flower', title: '自分の言葉で自己PRになる', text: 'AIは構成を整えるだけ。あなたの言葉は書き換えない。' },
]

export function SignUpPage() {
  const { profile, signUp } = useAuth()
  if (profile) return <Navigate to="/" replace />
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-md content-center gap-8 px-5 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))] md:max-w-4xl md:grid-cols-2 md:items-center md:gap-16">
      <section>
        <p className="text-sm font-bold text-muted-foreground">タネノート</p>
        <h1 className="mt-1 text-2xl font-bold">毎日の1分が、自己PRになる</h1>
        <ol className="mt-6 grid gap-5">
          {STEPS.map(({ stage, title, text }, i) => (
            <li key={stage} className="flex items-center gap-4">
              <Plant stage={stage} className="size-14" />
              <div>
                <h2 className="font-bold">
                  {i + 1}. {title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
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
        </AuthForm>
      </section>
    </main>
  )
}
