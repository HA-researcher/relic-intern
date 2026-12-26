import { useNavigate } from 'react-router'
import { useAuth } from '@/app/auth'
import { Button } from '@/components/ui/button'

/** 仮ページ（担当D が作る）。ほかの担当が中に入れるよう、ボタンだけ置いている */
export function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  return (
    <main className="grid min-h-dvh place-content-center gap-6 px-6 text-center">
      <h1 className="text-2xl font-bold">タネノート</h1>
      <Button size="lg" onClick={() => signIn('', '').then(() => navigate('/', { replace: true }))}>
        デモをはじめる
      </Button>
    </main>
  )
}
