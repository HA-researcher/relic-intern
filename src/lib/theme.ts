import { STORAGE_KEYS } from './storage'

export type Theme = 'dark' | 'light'

export const getTheme = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

const listeners = new Set<() => void>()
export const onThemeChange = (f: () => void) => void listeners.add(f)

/** 初期表示の切り替えは index.html のインラインスクリプトが行う */
export function setTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0c1230' : '#f4f1e4')
  localStorage.setItem(STORAGE_KEYS.theme, theme)
  listeners.forEach((f) => f())
}
