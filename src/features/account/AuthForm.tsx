import type { FormEvent, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ignoreComposingEnter } from './ignoreComposingEnter'

export interface AuthValues {
  name: string
  email: string
  password: string
}

/** ログインと新規登録で共通の入力欄。デモ版なので、空欄でも形式が違っても進める */
export function AuthForm({
  mode,
  onSubmit,
  children,
}: {
  mode: 'login' | 'signup'
  onSubmit: (values: AuthValues) => Promise<void>
  /** 送信ボタンの下に置くリンク */
  children?: ReactNode
}) {
  const signingUp = mode === 'signup'

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const text = (key: string) => String(data.get(key) ?? '')
    void onSubmit({ name: text('name').trim(), email: text('email').trim(), password: text('password') })
  }

  return (
    <form noValidate onSubmit={submit} onKeyDown={ignoreComposingEnter} className="flex flex-1 flex-col gap-5">
      <p className="text-sm leading-relaxed text-muted-foreground">
        デモ版です。空欄のまま進めます。パスワードは保存しません。
      </p>
      {signingUp && (
        <div className="grid gap-2">
          <Label htmlFor="name">表示名</Label>
          <Input id="name" name="name" autoComplete="nickname" />
        </div>
      )}
      <div className="grid gap-2">
        <Label htmlFor="email">メールアドレス</Label>
        <Input id="email" name="email" type="email" autoComplete="email" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">パスワード</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete={signingUp ? 'new-password' : 'current-password'}
        />
      </div>
      <div data-actions className="mt-auto grid gap-1">
        <Button type="submit" size="lg">
          {signingUp ? '登録してはじめる' : 'ログイン'}
        </Button>
        {children}
      </div>
    </form>
  )
}
