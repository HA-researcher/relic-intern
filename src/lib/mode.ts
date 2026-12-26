import { useSyncExternalStore } from 'react'
import { readJson, STORAGE_KEYS, writeJson } from './storage'

/**
 * 使い方のモード。芯は自己肯定感の積み上げで、就活は貯まった記録の使い道のひとつ。
 * モードで変わるのは文言と質問の傾向だけで、タネや下書きのデータは共通。
 */
export type Mode = 'esteem' | 'job'

export const MODES: { id: Mode; label: string; description: string }[] = [
  { id: 'esteem', label: '自己肯定感', description: '今日の小さな「できた」を貯めて、花畑を育てる' },
  { id: 'job', label: '就活', description: '経験を貯めて、自己PR・ガクチカの下書きを作る' },
]

/** モードごとの文言。画面側はここを参照し、文言を散らさない */
export const MODE_COPY: Record<
  Mode,
  { catchcopy: string; prLabel: string; prTitle: string; prEmpty: string; plantedToday: string }
> = {
  esteem: {
    catchcopy: '1日1問、1分。今日の小さな「できた」が、花になる。',
    prLabel: '言葉の記録',
    prTitle: '言葉の記録',
    prEmpty: '強みを1つ選ぶと、これまでのタネから、あなたの言葉をまとめた記録を作れます。',
    plantedToday: '今日の小さな「できた」が、花畑にひとつ増えました',
  },
  job: {
    catchcopy: '1日1問、1分。書いた言葉が、自己PRになる。',
    prLabel: '自己PR',
    prTitle: '自己PR',
    prEmpty: '強みを1つ選ぶと、これまでのタネから下書きを作れます。',
    plantedToday: '今日の経験が、将来の自己PRのタネになりました',
  },
}

const isMode = (v: unknown): v is Mode => v === 'esteem' || v === 'job'

/** 未設定の人は自己肯定感モードから始める */
let mode: Mode = (() => {
  const saved = readJson<unknown>(STORAGE_KEYS.mode)
  return isMode(saved) ? saved : 'esteem'
})()
const listeners = new Set<() => void>()

export const getMode = (): Mode => mode

export function setMode(next: Mode) {
  mode = next
  writeJson(STORAGE_KEYS.mode, next)
  listeners.forEach((f) => f())
}

export const useMode = (): Mode =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => mode,
  )
