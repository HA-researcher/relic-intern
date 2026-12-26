import type { Answer, AnswerInput, ImportedSeed, PrDraft, PrDraftInput, Seed, SeedInput, SeedPatch } from '@/types'

/**
 * データの読み書きの窓口。画面側はこの形だけを知っている。
 * Supabase 接続時は、同じ形の supabaseRepository を作って index.ts で差し替える。
 */
export interface Repository {
  listSeeds(): Promise<Seed[]>
  createSeed(input: SeedInput): Promise<Seed>
  updateSeed(id: string, patch: SeedPatch): Promise<Seed>
  deleteSeed(id: string): Promise<void>
  /**
   * タネを加え、deleteIds のタネを消す。途中で失敗したら、どちらも行わない。
   * 同じファイルを2回取り込んでも増えないよう、id はできるだけ引き継ぐ。
   */
  importSeeds(records: ImportedSeed[], deleteIds: string[]): Promise<void>
  createAnswer(input: AnswerInput): Promise<Answer>
  updateAnswer(id: string, body: string): Promise<Answer>
  deleteAnswer(id: string): Promise<void>
  listPrDrafts(): Promise<PrDraft[]>
  createPrDraft(input: PrDraftInput): Promise<PrDraft>
  updatePrDraft(id: string, patch: Partial<PrDraftInput>): Promise<PrDraft>
  deletePrDraft(id: string): Promise<void>
}
