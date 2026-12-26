import { useSyncExternalStore } from 'react'
import { readJson, STORAGE_KEYS, writeJson } from './storage'

/** esteem: 自己肯定感モード（初期値）、job: 就活モード。変わるのは見せ方と質問だけで、記録は共通 */
export type Mode = 'esteem' | 'job'

let mode: Mode = readJson<Mode>(STORAGE_KEYS.mode) === 'job' ? 'job' : 'esteem'
const listeners = new Set<() => void>()

export function setMode(next: Mode) {
  mode = next
  writeJson(STORAGE_KEYS.mode, next)
  listeners.forEach((f) => f())
}

export const useMode = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => mode,
  )
