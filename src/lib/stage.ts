import type { Mode } from './mode'
import { STARS, type PrDraft, type Seed, type Star } from '@/types'

/** 育つ段階。何をすると育つかは、stageOf がモードごとに決める */
export type Stage = 'seed' | 'sprout' | 'bud' | 'flower'
export const STAGE_LABEL: Record<Stage, string> = { seed: 'タネ', sprout: '芽', bud: 'つぼみ', flower: '花' }

/** 育ち具合を数で表したもの。大きいほど育っている */
export const GROWTH: Record<Stage, number> = { seed: 0, sprout: 1, bud: 2, flower: 3 }

export const missingStars = (seed: Seed): Star[] =>
  STARS.map((s) => s.id).filter((star) => !seed.answers.some((a) => a.star === star))

/**
 * 段階は保存せず、記録から毎回決める。モードを切り替えても、記録は変わらない。
 * 就活: STAR が埋まるほど育つ。タネ(0) → 芽(1〜3) → つぼみ(4) → 花(自己PRに使った)
 * 自己肯定感: 1つでも答えたら花。答えのないメモは、文章にするとつぼみ
 */
export function stageOf(seed: Seed, drafts: PrDraft[], mode: Mode): Stage {
  if (drafts.some((d) => d.seed_ids.includes(seed.id))) return 'flower'
  if (mode === 'esteem') return seed.answers.length > 0 ? 'flower' : seed.body ? 'bud' : 'seed'
  const missing = missingStars(seed).length
  return missing === 0 ? 'bud' : missing === STARS.length ? 'seed' : 'sprout'
}

export const seedTitle = (seed: Seed) => seed.title || seed.memos.join('、')
