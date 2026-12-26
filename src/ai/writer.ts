import type { AnswerInput, PrConditions, PrSection, Seed } from '@/types'

/** 今日の1問。seed_id が null なら、新しい経験についての質問 */
export type DailyQuestion = Pick<AnswerInput, 'star' | 'question'> & { seed_id: string | null }

export interface Reflection {
  title: string
  body: string
  tags: string[]
}

/**
 * AI の窓口。本物は API キーを隠すため Supabase Edge Functions 経由で呼ぶ想定。
 * 約束: 本人の回答(answers.body)は言い換えず、原文のまま引用する。
 * attempt は作り直した回数（0始まり）。
 */
export interface AiWriter {
  nextQuestion(seeds: Seed[], today: string): Promise<DailyQuestion>
  reflect(input: Pick<Seed, 'memos' | 'aspects' | 'answers'>, attempt: number): Promise<Reflection>
  writePr(seeds: Seed[], conditions: PrConditions, attempt: number): Promise<PrSection[]>
}
