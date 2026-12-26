import { STARS, type PrDraft, type Seed, type Star } from '@/types'

/** STAR が埋まるほど育つ。タネ(0) → 芽(1〜3) → つぼみ(4) → 花(自己PRに使った) */
export type Stage = 'seed' | 'sprout' | 'bud' | 'flower'
export const STAGE_LABEL: Record<Stage, string> = { seed: 'タネ', sprout: '芽', bud: 'つぼみ', flower: '花' }

/** 育ち具合を数で表したもの。大きいほど育っている */
export const GROWTH: Record<Stage, number> = { seed: 0, sprout: 1, bud: 2, flower: 3 }

export const missingStars = (seed: Seed): Star[] =>
  STARS.map((s) => s.id).filter((star) => !seed.answers.some((a) => a.star === star))

export function stageOf(seed: Seed, drafts: PrDraft[]): Stage {
  if (drafts.some((d) => d.seed_ids.includes(seed.id))) return 'flower'
  const missing = missingStars(seed).length
  return missing === 0 ? 'bud' : missing === STARS.length ? 'seed' : 'sprout'
}

export const seedTitle = (seed: Seed) => seed.title || seed.memos.join('、')
