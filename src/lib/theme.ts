import { STORAGE_KEYS } from './storage'

export type Theme = 'dark' | 'light'

export const getTheme = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

/** 初期表示の切り替えは index.html のインラインスクリプトが行う */
export function setTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1d1d1c' : '#fbfcfa')
  localStorage.setItem(STORAGE_KEYS.theme, theme)
}
