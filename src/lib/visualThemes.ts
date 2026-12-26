import { PALETTE, SEASONS } from '@/components/meadow/palette'
import type { Season } from './scene'

/**
 * ビジュアルテーマの定義はここに集約する。
 * 将来、花畑の季節・花の種類・夜空テーマなどをパックとして販売するときは、
 * この一覧にテーマを足し、所有状態（free か購入済みか）で出し分ける。
 * ランダム抽選は入れず、選んで買える形を想定する。今は課金実装なし。
 */
export interface VisualTheme {
  id: string
  label: string
  kind: 'season' | 'flower' | 'sky'
  /** 無料で使えるか。有料パックは将来ここを false にして所有判定を足す */
  free: boolean
  /** 季節テーマのとき、対応する季節 */
  season?: Season
}

/** いま使える季節テーマ。色そのものは meadow/palette.ts が持つ */
export const SEASON_THEMES: VisualTheme[] = SEASONS.map((label, i) => ({
  id: `season-${i}`,
  label,
  kind: 'season',
  free: true,
  season: i as Season,
}))

export const VISUAL_THEMES: VisualTheme[] = [...SEASON_THEMES]

/** 季節テーマのパレットを引く。テーマ追加時の入口をここにそろえる */
export const paletteOf = (season: Season) => PALETTE[season]
