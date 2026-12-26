import type { KeyboardEvent } from 'react'

/** 日本語入力の変換を確定する Enter で、フォームが送信されるのを防ぐ */
export function ignoreComposingEnter(e: KeyboardEvent) {
  if (e.key === 'Enter' && e.nativeEvent.isComposing) e.preventDefault()
}
