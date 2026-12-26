import { missingStars } from '@/lib/stage'
import type { Seed, Star } from '@/types'
import type { AiWriter, DailyQuestion } from '../writer'

const ASK: Record<Star, (name: string) => string> = {
  situation: (n) => `「${n}」は、いつ、どんな場面でしたか？`,
  task: (n) => `「${n}」のとき、何に困っていましたか？`,
  action: (n) => `「${n}」のとき、あなたはどう動きましたか？`,
  result: (n) => `「${n}」のあと、どうなりましたか？`,
}

/** 深掘りするタネがないときに聞く、新しい経験についての質問 */
const OPEN: Pick<DailyQuestion, 'star' | 'question'>[] = [
  { star: 'situation', question: '今日、いちばん頭を使ったのはどんな場面でしたか？' },
  { star: 'action', question: '今日、自分なりに工夫したことは何ですか？' },
  { star: 'task', question: '今日、思いどおりにいかなかったことは何ですか？' },
  { star: 'result', question: '今日、新しく気づいたことは何ですか？' },
  { star: 'action', question: '今日、だれかのために動いたことは何ですか？' },
]
let openAsked = 0

const nameOf = (seed: Seed) => seed.title || seed.memos.slice(0, 2).join('、')

/**
 * 前の日までのタネのうち、いちばん新しい STAR が未完成のものを深掘りする。
 * 今日メモしたばかりのタネは、翌日以降に聞く。
 * 「別の質問にする」では、画面側が聞き終えたタネを除いて呼び直す。
 */
export const nextQuestion: AiWriter['nextQuestion'] = async (seeds, today) => {
  const seed = seeds
    .filter((s) => s.occurred_on < today && nameOf(s) && missingStars(s).length > 0)
    .sort((a, b) => b.occurred_on.localeCompare(a.occurred_on))[0]
  if (seed) {
    const star = missingStars(seed)[0]
    return { seed_id: seed.id, star, question: ASK[star](nameOf(seed)) }
  }
  // 日ごとに変わり、続けて聞かれたときも同じ質問をくり返さない
  const day = Number(today.slice(-2))
  return { seed_id: null, ...OPEN[(day + openAsked++) % OPEN.length] }
}
