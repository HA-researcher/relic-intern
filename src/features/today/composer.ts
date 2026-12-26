import type { DailyQuestion, Reflection } from '@/ai/writer'
import { composerKey } from '@/lib/sample'
import { readJson, writeJson } from '@/lib/storage'
import type { Mode } from '@/lib/mode'
import type { Aspect } from '@/types'

/** 書きかけ。途中で寝てしまっても消えないように、入力のたびに保存する */
export interface AnswerDraft {
  /** 書き始めた日。翌日に続きを書いても、経験した日はこの日のまま */
  date: string
  question: DailyQuestion
  body: string
  /** 質問を出したときのモード。切り替えを入れる前の書きかけにはなく、就活の質問だった */
  mode?: Mode
  /** 「別の質問にする」で飛ばしたタネ */
  skipped: string[]
}
export interface MemoDraft {
  date: string
  words: string[]
  input: string
  aspects: Aspect[]
}
export interface ReviewDraft extends Reflection {
  attempt: number
}
interface Composer {
  answer?: AnswerDraft
  memo?: MemoDraft
  reviews?: Record<string, ReviewDraft>
  /** 「今日は休む」を選んだ日 */
  restedOn?: string
}

export const readComposer = () => readJson<Composer>(composerKey()) ?? {}

/** undefined を渡した項目は消える */
export const saveComposer = (patch: Partial<Composer>) =>
  writeJson(composerKey(), { ...readComposer(), ...patch })

export function saveReview(seedId: string, draft: ReviewDraft | undefined) {
  const { [seedId]: _, ...others } = readComposer().reviews ?? {}
  saveComposer({ reviews: draft ? { ...others, [seedId]: draft } : others })
}

export const hasMemoDraft = (d?: MemoDraft) => !!d && (d.words.length > 0 || d.input.trim() !== '')
