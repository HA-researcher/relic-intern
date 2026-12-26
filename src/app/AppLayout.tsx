import { Navigate, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { MODE_COPY, useMode } from '@/lib/mode'
import { cn } from '@/lib/utils'
import { useAuth } from './auth'

const navOf = (prLabel: string) => [
  { to: '/', label: '今日' },
  { to: '/seeds', label: 'タネ' },
  { to: '/pr', label: prLabel },
  { to: '/settings', label: '設定' },
]

/** ログイン後の枠。スマホは親指で届く下タブ、PC は左メニュー */
export function AppLayout() {
  const { profile } = useAuth()
  const mode = useMode()
  if (!profile) return <Navigate to="/login" replace />
  return (
    <div className="min-h-dvh md:pl-56">
      <nav
        aria-label="メインメニュー"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-earth-foreground/25 bg-earth pb-[env(safe-area-inset-bottom)] text-earth-foreground md:inset-y-0 md:right-auto md:w-56 md:border-t-0 md:bg-transparent md:text-foreground md:px-3 md:py-6"
      >
        <p className="mb-8 hidden px-3 font-note text-2xl font-semibold md:block">タネノート</p>
        <ul className="flex md:flex-col md:gap-1">
          {navOf(MODE_COPY[mode].prLabel).map(({ to, label }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                data-guide={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    '-mt-px flex h-14 items-center justify-center border-t-[3px] text-[0.9375rem] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:mt-0 md:h-12 md:justify-start md:border-t-0 md:border-l-[3px] md:px-3 md:text-base',
                    isActive ? 'border-current font-bold' : 'border-transparent opacity-80 hover:opacity-100',
                  )
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main className="mx-auto w-full max-w-3xl px-5 pt-6 pb-[calc(5rem+env(safe-area-inset-bottom))] md:px-8 md:py-10">
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
