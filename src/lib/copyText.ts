import { toast } from 'sonner'

/** クリップボードへコピーし、結果を知らせる。コピーできたら true */
export async function copyText(text: string, messages: { done: string; failed: string }) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(messages.done)
    return true
  } catch {
    toast.error(messages.failed)
    return false
  }
}
