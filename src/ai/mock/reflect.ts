import { STARS, type Aspect, type PRESET_TAGS, type Star } from '@/types'
import type { AiWriter } from '../writer'

type Tag = (typeof PRESET_TAGS)[number]

const TAG_WORDS: [Tag, RegExp][] = [
  ['粘り強さ', /あきらめ|諦め|何度|くり返|繰り返|やり直|粘/],
  ['継続力', /続け|続い|毎日|毎朝|毎週|習慣|日目|か月/],
  ['リーダーシップ', /リーダー|まとめ役|進行|幹事|代表|部長/],
  ['協調性', /チーム|グループ|みんな|協力|手伝/],
  ['コミュニケーション', /教え|話し|相談|接客|説明|ありがとう|聞いて/],
  ['計画力', /計画|予定|準備|締切|スケジュール/],
  ['課題解決', /工夫|改善|解決|直し|整理|原因/],
  ['探究心', /調べ|質問|研究|なぜ|授業|勉強|実験/],
  ['主体性', /自分から|提案|始め|やってみ|声をかけ/],
]

/** 言葉から見つからないときは、選んだ観点から選ぶ */
const ASPECT_TAG: Record<Aspect, Tag> = {
  did: '主体性', devised: '課題解決', hard: '粘り強さ', learned: '探究心', happy: '主体性',
}

const OPENINGS = [
  (w: string) => `${w}。この日のことを、忘れないうちに残しておく。`,
  (w: string) => `この日をふり返ると、浮かんでくるのは${w}。`,
  (w: string) => `${w}。短い言葉だけれど、大事にしたい経験だった。`,
]

const STAR_LEAD: Record<Star, string> = {
  situation: 'どんな場面だったかというと、',
  task: '困っていたのは、',
  action: '自分がしたことは、',
  result: 'そのあとのことは、',
}

/** 選んだ観点だけを文にする。本人が書いていない出来事は足さない */
const ASPECT_LINE: Record<Aspect, string> = {
  did: '自分が動いた一日として、覚えておきたい。',
  devised: '自分なりに工夫したところがあった。',
  hard: '大変だったことも、そのまま書いておく。',
  learned: 'ここから学んだことがあった。',
  happy: '嬉しかった気持ちも、いっしょに残しておく。',
}

const quote = (words: string[]) => words.map((w) => `「${w}」`).join('')
const clip = (text: string, max = 30) => {
  const chars = [...text]
  return chars.length > max ? `${chars.slice(0, max - 1).join('')}…` : text
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** 本人の言葉は「」の中に原文のまま置き、つなぎの言葉だけを足す */
export const reflect: AiWriter['reflect'] = async ({ memos, aspects, answers }, attempt) => {
  await wait(700)
  const said = STARS.flatMap(({ id }) => answers.filter((a) => a.star === id))
  // 回答から抜き出したメモは、同じ言葉を2回書かないように省く
  const words = memos.filter((m) => !said.some((a) => a.body.includes(m.replace(/…$/, ''))))
  if (!words.length && !said.length) throw new Error('言葉にするメモがありません')

  const titles = [
    memos.slice(0, 2).join('、'),
    memos.at(-1),
    memos[0] && `${memos[0]}のこと`,
  ].filter((t): t is string => !!t)

  const all = [...memos, ...said.map((a) => a.body)].join('\n')
  const found = TAG_WORDS.filter(([, re]) => re.test(all)).map(([tag]) => tag)
  const tags = found.length ? found : aspects.map((a) => ASPECT_TAG[a])

  return {
    title: clip(titles.length ? titles[attempt % titles.length] : said[0].body.split('\n')[0]),
    body: [
      words.length ? OPENINGS[attempt % OPENINGS.length](quote(words)) : 'この日のことを、忘れないうちに残しておく。',
      ...said.map((a) => `${STAR_LEAD[a.star]}「${a.body}」。`),
      ...aspects.map((a) => ASPECT_LINE[a]),
    ].join('\n'),
    tags: [...new Set(tags)].slice(0, 3),
  }
}
