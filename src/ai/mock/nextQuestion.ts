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
/** 自己肯定感モードの質問。「なにもしてない」と思う日でも答えられる大きさにする */
const SMALL: Pick<DailyQuestion, 'star' | 'question' | 'hint'>[] = [
  { star: 'action', question: '今日、小さくてもできたことは何ですか？', hint: '洗たくをした、でも大丈夫です' },
  { star: 'result', question: '最近、だれかに「ありがとう」と言われたことは何ですか？', hint: 'ドアを押さえた、くらいのことでも' },
  { star: 'result', question: '今日、少しでも嬉しかったことは何ですか？', hint: 'お昼がおいしかった、でも' },
  { star: 'action', question: '今日、面倒だったけれどやったことは何ですか？', hint: 'お風呂に入った、でも' },
  { star: 'situation', question: '今日、ほっとしたのはどんなときでしたか？', hint: '家に着いたとき、布団に入ったとき' },
  { star: 'action', question: '今日、自分のためにしたことは何ですか？', hint: '早めに休んだ、も入ります' },
  { star: 'action', question: '今日、だれかのためにしたことは何ですか？', hint: '返信をした、くらいのことでも' },
  { star: 'result', question: '今日、いいなと思ったものは何ですか？', hint: '空の色、聞いた曲、だれかの言葉' },
]
let openAsked = 0

const nameOf = (seed: Seed) => seed.title || seed.memos.slice(0, 2).join('、')

/**
 * 自己肯定感モードでは、毎日新しい小さな経験を聞く。
 * 就活モードでは、前の日までのタネのうち、いちばん新しい STAR が未完成のものを深掘りする。
 * 今日メモしたばかりのタネは、翌日以降に聞く。
 * 「別の質問にする」では、画面側が聞き終えたタネを除いて呼び直す。
 */
export const nextQuestion: AiWriter['nextQuestion'] = async (seeds, today, mode) => {
  // 日ごとに変わり、続けて聞かれたときも同じ質問をくり返さない
  const open = <T,>(list: T[]) => list[(Number(today.slice(-2)) + openAsked++) % list.length]
  if (mode === 'esteem') return { seed_id: null, ...open(SMALL) }

  const seed = seeds
    .filter((s) => s.occurred_on < today && nameOf(s) && missingStars(s).length > 0)
    .sort((a, b) => b.occurred_on.localeCompare(a.occurred_on))[0]
  if (seed) {
    const star = missingStars(seed)[0]
    return { seed_id: seed.id, star, question: ASK[star](nameOf(seed)) }
  }
  return { seed_id: null, ...open(OPEN) }
}
