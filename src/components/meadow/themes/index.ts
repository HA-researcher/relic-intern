import { classic } from './classic'
import type { Kind, MeadowTheme } from './types'

export type * from './types'

export const SEASONS = ['春', '夏', '秋', '冬'] as const

/**
 * 花畑のテーマの一覧。パックを足すときは、このフォルダにファイルを1つ作り、ここに加える。
 * 一部だけ変えるなら { ...classic, id, name, kinds } のように書ける。
 * 選ばれている id は、lib/scene.ts の theme に入る
 */
const THEMES: MeadowTheme[] = [classic]

/** 知らない id（配信を終えたパックなど）なら、いつもの花畑にする */
export const themeOf = (id: string) => THEMES.find((t) => t.id === id) ?? classic

/** 同じタネは、どの画面でも同じ花になる */
export function kindOf(id: string, { kinds }: MeadowTheme): Kind {
  let h = 7
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return kinds[h % kinds.length]
}
