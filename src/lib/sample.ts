import { useSyncExternalStore } from 'react'
import { STORAGE_KEYS } from './storage'

/**
 * 見本の花畑。見ているあいだは、記録と書きかけを別の場所に置き、本人のものには触らない。
 * 見本の記録があるあいだを「見ている」とみなす
 */
export const isSample = () => {
  try {
    return localStorage.getItem(STORAGE_KEYS.sampleDb) !== null
  } catch {
    return false
  }
}

export const dbKey = () => (isSample() ? STORAGE_KEYS.sampleDb : STORAGE_KEYS.db)
export const composerKey = () => (isSample() ? STORAGE_KEYS.sampleComposer : STORAGE_KEYS.composer)

const listeners = new Set<() => void>()
export const notifySample = () => listeners.forEach((f) => f())

export const useSample = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    isSample,
  )
