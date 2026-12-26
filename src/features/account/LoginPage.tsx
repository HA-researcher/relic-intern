import { Link, Navigate } from 'react-router'
import { useAuth } from '@/app/auth'
import { Plant } from '@/components/Plant'
import { Button } from '@/components/ui/button'
import { AuthForm } from './AuthForm'

export function LoginPage() {
  const { profile, signIn } = useAuth()
  // ログインすると profile が入り、ここから今日の1問へ移る
  if (profile) return <Navigate to="/" replace />
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-end gap-8 px-5 pt-10 pb-[calc(2rem+env(safe-area-inset-bottom))] md:justify-center">
      <header className="grid justify-items-center gap-3 text-center">
        <Plant stage="sprout" className="size-20" />
        <h1 className="text-2xl font-bold">タネノート</h1>
        <p className="text-muted-foreground">1日1問、1分で、自己PRのタネを貯める</p>
      </header>
      <AuthForm mode="login" onSubmit={({ email, password }) => signIn(email, password)} />
      <Button asChild variant="ghost">
        <Link to="/signup">はじめての方は新規登録</Link>
      </Button>
    </main>
  )
}
