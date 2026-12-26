import { useSyncExternalStore } from 'react'
import { fromDateKey, journalToday } from './date'
import { readJson, STORAGE_KEYS, writeJson } from './storage'
import { getTheme, onThemeChange } from './theme'

export type Season = 0 | 1 | 2 | 3

/** 風景の設定。season が null なら、いまの季節に合わせる */
interface ScenePrefs {
  season: Season | null
  /** 虫が苦手な人のため、初期値はオフ */
  bugs: boolean
  /** 花畑のテーマの id。いまは1つだけなので、選ぶ画面はない */
  theme: string
}

/** 3〜5月が春(0)、6〜8月が夏(1)、9〜11月が秋(2)、12〜2月が冬(3) */
export const seasonOf = (date: string) => (Math.floor((fromDateKey(date).getMonth() + 10) / 3) % 4) as Season

let prefs: ScenePrefs = { season: null, bugs: false, theme: 'classic', ...readJson<Partial<ScenePrefs>>(STORAGE_KEYS.scene) }
const make = () => ({ ...prefs, shown: prefs.season ?? seasonOf(journalToday()), night: getTheme() === 'dark' })
let snapshot = make()
const listeners = new Set<() => void>()
const notify = () => {
  snapshot = make()
  listeners.forEach((f) => f())
}
onThemeChange(notify)

export function setScene(patch: Partial<ScenePrefs>) {
  prefs = { ...prefs, ...patch }
  writeJson(STORAGE_KEYS.scene, prefs)
  notify()
}

/** shown は、いま画面に出す季節 */
export const useScene = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => snapshot,
  )
