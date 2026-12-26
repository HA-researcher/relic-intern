import { useSyncExternalStore } from 'react'
import { journalToday } from './date'

function subscribe(f: () => void) {
  const timer = setInterval(f, 60_000)
  document.addEventListener('visibilitychange', f)
  addEventListener('focus', f)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', f)
    removeEventListener('focus', f)
  }
}

/** 「今日」。アプリを開いたまま日が変わっても、画面に戻ったときに新しい日になる */
export const useToday = () => useSyncExternalStore(subscribe, () => journalToday())
