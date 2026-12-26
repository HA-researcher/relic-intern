import type { Answer, AnswerInput, PrDraft, PrDraftInput, Seed, SeedInput, SeedPatch } from '@/types'

/**
 * データの読み書きの窓口。画面側はこの形だけを知っている。
 * Supabase 接続時は、同じ形の supabaseRepository を作って index.ts で差し替える。
 */
export interface Repository {
  listSeeds(): Promise<Seed[]>
  createSeed(input: SeedInput): Promise<Seed>
  updateSeed(id: string, patch: SeedPatch): Promise<Seed>
  deleteSeed(id: string): Promise<void>
  createAnswer(input: AnswerInput): Promise<Answer>
  updateAnswer(id: string, body: string): Promise<Answer>
  deleteAnswer(id: string): Promise<void>
  listPrDrafts(): Promise<PrDraft[]>
  createPrDraft(input: PrDraftInput): Promise<PrDraft>
  updatePrDraft(id: string, patch: Partial<PrDraftInput>): Promise<PrDraft>
  deletePrDraft(id: string): Promise<void>
}
