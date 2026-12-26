/**
 * Supabase のテーブル行と同じ形（snake_case）で定義している。
 * 接続時は `supabase gen types` の型に置き換えられる。
 */

export const ASPECTS = [
  { id: 'did', label: '今日やったこと' },
  { id: 'devised', label: '工夫したこと' },
  { id: 'hard', label: '大変だったこと' },
  { id: 'learned', label: '学んだこと' },
  { id: 'happy', label: '嬉しかったこと' },
] as const
export type Aspect = (typeof ASPECTS)[number]['id']

/** STAR法。1日1問の質問は、このどれかを埋めるために出す */
export const STARS = [
  { id: 'situation', label: '状況', hint: 'いつ、どこで、何があった？' },
  { id: 'task', label: '課題', hint: '何に困っていた？ 何を目指した？' },
  { id: 'action', label: '行動', hint: '自分はどう動いた？ 何を工夫した？' },
  { id: 'result', label: '結果・学び', hint: 'どうなった？ 何に気づいた？' },
] as const
export type Star = (typeof STARS)[number]['id']

export const PRESET_TAGS = [
  '粘り強さ', '継続力', '課題解決', '主体性', '協調性',
  'リーダーシップ', 'コミュニケーション', '計画力', '探究心',
] as const

/** answers テーブル。1日1問への回答。body は本人の言葉なので、AI は書き換えない */
export interface Answer {
  id: string
  user_id: string
  seed_id: string
  star: Star
  question: string
  body: string
  answered_on: string
  created_at: string
  updated_at: string
}
export type AnswerInput = Pick<Answer, 'seed_id' | 'star' | 'question' | 'body' | 'answered_on'>

/** seeds テーブル（1つの経験 = 1行。1日に何個でもよい） */
export interface Seed {
  id: string
  user_id: string
  occurred_on: string
  memos: string[]
  aspects: Aspect[]
  /** 言語化するまで null */
  title: string | null
  /** 日記風の振り返り。言語化するまで null */
  body: string | null
  tags: string[]
  created_at: string
  updated_at: string
  /** answers を結合したもの。Supabase では select('*, answers(*)') で取れる */
  answers: Answer[]
}
export type SeedInput = Pick<Seed, 'occurred_on' | 'memos' | 'aspects'> & Partial<Pick<Seed, 'title' | 'body' | 'tags'>>
export type SeedPatch = Partial<SeedInput>

/** 書き出したファイルから読んだタネ。id は、ファイルになければ null */
export type ImportedSeed = Required<SeedInput> & { id: string | null; answers: Omit<AnswerInput, 'seed_id'>[] }

export type PrKind = 'self_pr' | 'gakuchika'
export const PR_KIND_LABEL: Record<PrKind, string> = { self_pr: '自己PR', gakuchika: 'ガクチカ' }
export type WritingStyle = 'desu' | 'dearu'
export const STYLE_LABEL: Record<WritingStyle, string> = { desu: 'です・ます', dearu: 'だ・である' }

/** 下書きを作るときの条件 */
export interface PrConditions {
  kind: PrKind
  target_length: number
  strength: string | null
  target_company: string | null
  writing_style: WritingStyle
}

export type PrSectionRole = 'opening' | Star | 'closing'
/** 下書きの1段落。本人の言葉は text の中に原文のまま入れる */
export interface PrSection {
  role: PrSectionRole
  text: string
}

/** pr_drafts テーブル。sections は jsonb。seed_ids は中間テーブル pr_draft_seeds に対応 */
export interface PrDraft extends PrConditions {
  id: string
  user_id: string
  sections: PrSection[]
  seed_ids: string[]
  created_at: string
  updated_at: string
}
export type PrDraftInput = PrConditions & Pick<PrDraft, 'sections' | 'seed_ids'>

/** profiles テーブル */
export interface Profile {
  id: string
  email: string
  display_name: string
  /** 1か月パスの期限。未購入は null */
  pass_until: string | null
}
