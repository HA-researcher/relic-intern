import { STARS } from '@/types'
import type { AiWriter } from '../writer'

/** 最小実装（担当C が作り込む）: 文字数・文体・応募先はまだ反映していない */
export const writePr: AiWriter['writePr'] = async (seeds, { strength }) => [
  { role: 'opening', text: `私の強みは${strength ?? '主体性'}です。` },
  ...STARS.flatMap(({ id }) => {
    const answer = seeds.flatMap((s) => s.answers).find((a) => a.star === id)
    return answer ? [{ role: id, text: `「${answer.body}」` }] : []
  }),
  { role: 'closing', text: 'この強みを、仕事でも活かしていきたいです。' },
]
