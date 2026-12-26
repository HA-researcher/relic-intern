import { missingStars, seedTitle } from '@/lib/stage'
import type { Star } from '@/types'
import type { AiWriter } from '../writer'

const ASK: Record<Star, (title: string) => string> = {
  situation: (t) => `「${t}」は、いつ、どんな場面でしたか？`,
  task: (t) => `「${t}」のとき、何に困っていましたか？`,
  action: (t) => `「${t}」のとき、あなたはどう動きましたか？`,
  result: (t) => `「${t}」のあと、どうなりましたか？`,
}

/** 最小実装（担当A が作り込む）: いちばん新しい、STAR が未完成のタネについて聞く */
export const nextQuestion: AiWriter['nextQuestion'] = async (seeds) => {
  const seed = seeds.find((s) => missingStars(s).length > 0)
  if (!seed) return { seed_id: null, star: 'situation', question: '今日、いちばん頭を使ったのはどんな場面でしたか？' }
  const star = missingStars(seed)[0]
  return { seed_id: seed.id, star, question: ASK[star](seedTitle(seed)) }
}
