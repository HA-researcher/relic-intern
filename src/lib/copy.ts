import { STARS, type Star } from '@/types'
import { useMode, type Mode } from './mode'
import type { Stage } from './stage'

interface PlantedInfo {
  stage: Stage
  isToday: boolean
  /** まだ答えていない STAR の数 */
  missing: number
  /** 花畑に咲いている花の数 */
  flowers: number
}

/** モードで変わる文言。画面に直接書かず、ここに集める */
interface Copy {
  tagline: string
  signUpLead: string
  /** 下メニューの /pr の名前 */
  prNav: string
  answered: string
  memoPlaceholder: string
  tagsHeading: string
  planted: (info: PlantedInfo) => { title: string; next: string }
  /** 回答の4つの枠の呼び方 */
  stars: Record<Star, { label: string; hint: string }>
  /** タネの詳細で、回答の枠の上に出す説明 */
  starsNote: (missing: number) => string
  /** タネの一覧に出す、回答の数 */
  filled: (count: number) => string
  usePr: string
  guide: { seeds: { title: string; text: string }; pr: { title: string; text: string } }
}

const JOB_NEXT: Record<Stage, (missing: number) => string> = {
  seed: () => '明日からの1問に答えると、芽が出ます。',
  sprout: (n) => `あと${n}つ答えると、つぼみになります。`,
  bud: () => '自己PRに使える材料がそろいました。',
  flower: () => 'この経験は、もう自己PRで花を咲かせています。',
}

export const COPY: Record<Mode, Copy> = {
  esteem: {
    tagline: '1日1問、1分。今日の小さな「できた」が、花になる。',
    signUpLead: '1日1問、1分。今日の小さな「できた」が、花になる。',
    prNav: '言葉',
    answered: '今日の言葉は、花畑に残りました',
    memoPlaceholder: '洗たく、早起き、電話に出た',
    tagsHeading: 'この日の自分に近いものに○',
    planted: ({ stage, isToday, flowers }) => {
      const day = isToday ? '今日' : 'この日'
      if (stage === 'flower') return { title: `${day}の言葉が、花になりました`, next: flowers === 1 ? 'あなたの花畑の、最初の1輪です。' : `花畑に、${flowers}輪咲いています。` }
      if (stage === 'seed') return { title: `${day}のことが、タネになりました`, next: '文章にすると、つぼみになります。' }
      return { title: `${day}のことが、つぼみになりました`, next: 'タネの画面でひとこと書き足すと、花が咲きます。' }
    },
    stars: {
      situation: { label: 'どんなとき', hint: 'いつ、どこで、何があった？' },
      task: { label: '気がかりだったこと', hint: '迷ったことや、困ったことはあった？' },
      action: { label: 'したこと', hint: '小さなことでも、何をした？' },
      result: { label: 'そのあと', hint: 'どうなった？ どんな気持ちになった？' },
    },
    starsNote: (missing) => (missing ? '空いているところは、書きたくなったときだけで大丈夫です。' : 'この日のことが、たくさん残っています。'),
    filled: (count) => (count ? `言葉 ${count}つ` : 'メモ'),
    usePr: '自己PRの下書きに使う',
    guide: {
      seeds: { title: '書いた言葉は花になる', text: '答えた日は、花畑に花が咲きます。書いたものは、ここでいつでも読み返せます。' },
      pr: { title: '自分の言葉が貯まっていく', text: '書いた言葉だけを並べて読めます。自己PRの下書きにも使えます。' },
    },
  },
  job: {
    tagline: '1日1問、1分。書いた言葉が、自己PRになる。',
    signUpLead: '1日1問、1分。小さな経験が、自分の言葉のまま自己PRになる。',
    prNav: '自己PR',
    answered: '今日の1問は書きました',
    memoPlaceholder: 'カフェバイト、新人に教えた',
    tagsHeading: 'あてはまる強みに○',
    planted: ({ stage, isToday, missing }) => ({
      title: isToday ? '今日の経験が、将来の自己PRのタネになりました' : 'この日の経験に、言葉がひとつ増えました',
      next: JOB_NEXT[stage](missing),
    }),
    stars: Object.fromEntries(STARS.map(({ id, label, hint }) => [id, { label, hint }])) as Copy['stars'],
    starsNote: (missing) => (missing ? `あと${missing}つ答えると、自己PRの材料がそろいます。` : '自己PRの材料がそろいました。'),
    filled: (count) => `STAR ${count}/${STARS.length}`,
    usePr: 'このタネで自己PRを作る',
    guide: {
      seeds: { title: '書いた言葉はタネになる', text: 'ここに貯まります。質問に答えるほど育って、花に近づきます。' },
      pr: { title: 'タネから自己PRを作る', text: '強みを選ぶと、あなたの言葉を引用した下書きができます。' },
    },
  },
}

export const useCopy = () => COPY[useMode()]
