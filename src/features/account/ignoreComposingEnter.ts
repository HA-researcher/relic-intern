import type { KeyboardEvent } from 'react'

/**
 * 日本語入力の変換を確定する Enter で、フォームが送信されるのを防ぐ。
 * Safari では確定の Enter で isComposing が false になるので、変換中を表す keyCode 229 も見る
 */
export function ignoreComposingEnter(e: KeyboardEvent) {
  if ((e.key === 'Enter' && e.nativeEvent.isComposing) || e.nativeEvent.keyCode === 229) e.preventDefault()
}
