import { createContext, use, useState, type ReactNode } from 'react'
import { DEMO_USER_ID } from '@/data/localRepository'
import { track } from '@/lib/analytics'
import { readJson, STORAGE_KEYS, writeJson } from '@/lib/storage'
import type { Profile } from '@/types'

interface Auth {
  profile: Profile | null
  signIn(email: string, password: string): Promise<void>
  signUp(name: string, email: string, password: string): Promise<void>
  signOut(): Promise<void>
  updateProfile(patch: Partial<Pick<Profile, 'display_name' | 'pass_until'>>): Promise<void>
}

/** このブラウザで一度も始めていない人。ログアウトした人は含まない */
export const isNewcomer = () => {
  try {
    return localStorage.getItem(STORAGE_KEYS.session) === null
  } catch {
    return false
  }
}

const AuthContext = createContext<Auth | null>(null)

/** 見た目だけの認証。どんな入力でも通り、パスワードはどこにも保存しない。後で supabase.auth に差し替える */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(() => readJson<Profile>(STORAGE_KEYS.session))
  const save = (next: Profile | null) => {
    writeJson(STORAGE_KEYS.session, next)
    setProfile(next)
  }
  const enter = (display_name: string, email: string) =>
    save({ id: DEMO_USER_ID, email, display_name, pass_until: null })

  return (
    <AuthContext
      value={{
        profile,
        signIn: async (email) => {
          enter('ゲスト', email)
          track('login')
        },
        signUp: async (name, email) => {
          enter(name || 'ゲスト', email)
          track('sign_up')
        },
        signOut: async () => save(null),
        updateProfile: async (patch) => {
          if (profile) save({ ...profile, ...patch })
        },
      }}
    >
      {children}
    </AuthContext>
  )
}

export function useAuth() {
  const auth = use(AuthContext)
  if (!auth) throw new Error('AuthProvider の内側で使ってください')
  return auth
}
