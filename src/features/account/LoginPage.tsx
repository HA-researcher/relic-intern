import { Link, Navigate } from 'react-router'
import { useAuth } from '@/app/auth'
import { BgmButton } from '@/components/BgmButton'
import { MODE_COPY, useMode } from '@/lib/mode'
import { Button } from '@/components/ui/button'
import { AuthForm } from './AuthForm'

export function LoginPage() {
  const { profile, signIn } = useAuth()
  const mode = useMode()
  // ログインすると profile が入り、ここから今日の1問へ移る
  if (profile) return <Navigate to="/" replace />
  return (
    <main className="mx-auto on-meadow flex min-h-dvh w-full max-w-md flex-col gap-6 px-5 pt-10 pb-[calc(2rem+env(safe-area-inset-bottom))]">
      <header>
        <div className="flex items-center justify-between">
          <h1 className="font-note text-4xl font-semibold">タネノート</h1>
          <BgmButton className="-mr-5" />
        </div>
        <p className="mt-3">{MODE_COPY[mode].catchcopy}</p>
      </header>
      <AuthForm mode="login" onSubmit={({ email, password }) => signIn(email, password)}>
        <Button asChild variant="ghost">
          <Link to="/signup">はじめての方は新規登録</Link>
        </Button>
        <Button asChild variant="ghost"><Link to="/privacy">プライバシーポリシー</Link></Button>
      </AuthForm>
    </main>
  )
}
