import type { DailyQuestion, Reflection } from '@/ai/writer'
import { readJson, STORAGE_KEYS, writeJson } from '@/lib/storage'
import type { Aspect, PrConditions } from '@/types'

/** 書きかけ。途中で寝てしまっても消えないように、入力のたびに保存する */
export interface AnswerDraft {
  /** 書き始めた日。翌日に続きを書いても、経験した日はこの日のまま */
  date: string
  question: DailyQuestion
  body: string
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
  /** タネの詳細で書きかけた回答。キーは回答の ID か、タネの ID と STAR */
  stars?: Record<string, string>
  /** 自己PRの下書きを作るときに選んだ条件 */
  pr?: Omit<PrConditions, 'strength'>
  /** 「今日は休む」を選んだ日 */
  restedOn?: string
}

export const readComposer = () => readJson<Composer>(STORAGE_KEYS.composer) ?? {}

/** undefined を渡した項目は消える */
export const saveComposer = (patch: Partial<Composer>) =>
  writeJson(STORAGE_KEYS.composer, { ...readComposer(), ...patch })

export function saveReview(seedId: string, draft: ReviewDraft | undefined) {
  const { [seedId]: _, ...others } = readComposer().reviews ?? {}
  saveComposer({ reviews: draft ? { ...others, [seedId]: draft } : others })
}

export function saveStar(key: string, body: string | null) {
  const { [key]: _, ...others } = readComposer().stars ?? {}
  saveComposer({ stars: body === null ? others : { ...others, [key]: body } })
}

export const hasMemoDraft = (d?: MemoDraft) => !!d && (d.words.length > 0 || d.input.trim() !== '')
