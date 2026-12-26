import { trackPage } from '@/lib/analytics'
import type { router as appRouter } from './router'

/** 画面が変わるたびに、画面の種類（'/seeds/:id' など）を計測へ送る */
export function trackPages(router: typeof appRouter) {
  let last = ''
  let timer: ReturnType<typeof setTimeout>
  const visit = () => {
    clearTimeout(timer)
    // ログイン画面などへの自動の移動で、通り過ぎただけの画面を数えない
    timer = setTimeout(() => {
      const { location, matches } = router.state
      if (location.pathname === last) return
      last = location.pathname
      trackPage(`/${matches.map((m) => m.route.path).filter((p) => p && p !== '/').join('/').replace(/^\//, '')}`)
    }, 300)
  }
  router.subscribe(visit)
  visit()
}
