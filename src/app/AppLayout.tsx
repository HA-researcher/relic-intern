import { BookOpen, PenLine, Settings, Sprout } from 'lucide-react'
import { Navigate, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { Plant } from '@/components/Plant'
import { cn } from '@/lib/utils'
import { useAuth } from './auth'

const NAV = [
  { to: '/', label: '今日', icon: PenLine },
  { to: '/seeds', label: 'タネ', icon: Sprout },
  { to: '/pr', label: '自己PR', icon: BookOpen },
  { to: '/settings', label: '設定', icon: Settings },
]

/** ログイン後の枠。スマホは親指で届く下タブ、PC は左メニュー */
export function AppLayout() {
  const { profile } = useAuth()
  if (!profile) return <Navigate to="/login" replace />
  return (
    <div className="min-h-dvh md:pl-56">
      <nav
        aria-label="メインメニュー"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-56 md:border-t-0 md:border-r md:px-3 md:py-6"
      >
        <p className="mb-6 hidden items-center gap-2 px-2 text-lg font-bold md:flex">
          <Plant stage="sprout" className="size-8" />
          タネノート
        </p>
        <ul className="flex md:flex-col md:gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex h-16 flex-col items-center justify-center gap-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:h-12 md:flex-row md:justify-start md:gap-3 md:rounded-xl md:px-3 md:text-sm',
                    isActive ? 'font-bold text-primary md:bg-accent' : 'text-muted-foreground hover:text-foreground',
                  )
                }
              >
                <Icon aria-hidden className="size-5" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main className="mx-auto w-full max-w-3xl px-5 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:px-8 md:py-10">
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
