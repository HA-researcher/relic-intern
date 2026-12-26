import { addDays } from '@/lib/date'
import type { PrDraft, Seed, Star } from '@/types'

type Sample = Pick<Seed, 'memos' | 'aspects' | 'title' | 'body' | 'tags'> & {
  daysAgo: number
  /** 本人の話し言葉のまま。AI が整えた文にしない */
  answers: Partial<Record<Star, string>>
}

const QUESTIONS: Record<Star, string> = {
  situation: 'それは、いつ、どんな場面でしたか？',
  task: 'そのとき、何に困っていましたか？',
  action: 'あなたは、どう動きましたか？',
  result: 'その結果、どうなりましたか？',
}

const SAMPLES: Sample[] = [
  {
    daysAgo: 1,
    memos: ['カフェバイト', '新人に教えた', 'ありがとうと言われた'],
    aspects: ['did', 'devised', 'happy'],
    title: '新人さんに、手順メモを作って教えた',
    body: '入って3日目の新人さんと一緒だった。レジ締めの手順を小さなメモにまとめて渡したら、「これがあると安心です」と言ってもらえた。',
    tags: ['主体性', 'コミュニケーション'],
    answers: {
      situation: '入って3日目の新人さんと2人で閉店作業をした',
      action: 'レジ締めの手順を小さなメモにまとめて渡した',
    },
  },
  {
    daysAgo: 2,
    memos: ['ゼミの発表準備', 'アンケートの集計が合わない'],
    aspects: ['did', 'hard'],
    title: null, body: null, tags: [], answers: {},
  },
  {
    daysAgo: 4,
    memos: ['ゼミ', '意見が割れた', '付箋に書き出した'],
    aspects: ['did', 'devised', 'learned'],
    title: '割れた意見を、付箋に書き出して整理した',
    body: 'ゼミで調査テーマの意見が二つに割れた。主張と理由を付箋に書き出して並べたら、食い違っていたのは結論ではなく前提だった。',
    tags: ['課題解決', '協調性'],
    answers: {
      situation: 'ゼミのグループワークで、調査テーマの意見が真っ二つに割れた',
      task: '同じ話のくり返しで、30分たっても何も決まらなかった',
      action: 'それぞれの主張と理由を付箋に書き出して並べてみた',
      result: '割れていたのは結論じゃなくて前提だと気づいて、その日のうちに決まった',
    },
  },
  {
    daysAgo: 9,
    memos: ['朝ラン', '30日目', '雨の日は筋トレ'],
    aspects: ['did', 'devised', 'happy'],
    title: '朝のランニングが30日続いた',
    body: '朝のランニングが30日続いた。雨の日は部屋で筋トレに変えて、何もしない日を作らなかった。',
    tags: ['粘り強さ', '継続力'],
    answers: {
      situation: '体力をつけたくて、大学2年の春に朝ランを始めた',
      task: '前は雨が降ると休んで、そのまま3日でやめていた',
      action: '雨の日は部屋で筋トレに変えて、何もしない日を作らなかった',
      result: '30日続いて、完璧じゃなくても形を変えれば続くんだとわかった',
    },
  },
  {
    daysAgo: 13,
    memos: ['サークルの新歓', '来場者が少ない', '受付を入口に移した'],
    aspects: ['hard', 'devised'],
    title: '新歓の受付を、入口のそばに移した',
    body: '新歓の午前中、思ったように人が来なかった。受付を入口のそばに移したら、午後は足を止めてくれる人が増えた。',
    tags: ['課題解決', 'リーダーシップ'],
    answers: {
      situation: 'サークルの新歓で、午前中に5人しか来なかった',
      action: '受付が奥にあって入りにくそうだったから、入口のそばに移そうと言った',
      result: '午後は20人くらい来てくれて、来る人の目線って大事だと思った',
    },
  },
  {
    daysAgo: 13,
    memos: ['統計の授業', '質問しに行った'],
    aspects: ['did', 'learned'],
    title: 'わからないまま帰らず、質問しに行った',
    body: '信頼区間の意味が腑に落ちなくて、どこまでわかっているかをノートに書いてから先生に質問しに行った。',
    tags: ['探究心', '粘り強さ'],
    answers: {
      task: '信頼区間の意味が、授業を聞いてもどうしても腑に落ちなかった',
      action: 'どこまでわかっているかをノートに書いてから、先生に3回質問しに行った',
    },
  },
  {
    daysAgo: 21,
    memos: ['アプリ開発プロジェクト', '遅れていた', '毎朝5分の確認'],
    aspects: ['did', 'hard', 'devised'],
    title: '毎朝5分の確認で、遅れを取り戻した',
    body: 'チーム開発の遅れに気づくのが、いつも締切の直前だった。毎朝5分だけ進み具合を話す時間を作ったら、発表に間に合った。',
    tags: ['リーダーシップ', '粘り強さ', '課題解決'],
    answers: {
      situation: '授業のアプリ開発で、4人チームの進行役になった',
      task: '作業が遅れていることに、いつも締切の直前で気づいていた',
      action: '最初は面倒がられたけど、毎朝5分だけ全員に困りごとを聞き続けた',
      result: '早めに手伝えるようになって、予定していた機能が全部発表に間に合った',
    },
  },
  {
    daysAgo: 34,
    memos: ['英単語', '通学の電車', '3か月'],
    aspects: ['did', 'learned'],
    title: '通学の電車で、英単語を3か月続けている',
    body: '通学の電車で英単語を見る習慣が3か月になった。毎日必ずある時間にくっつけたら、自然に続いた。',
    tags: ['継続力', '計画力'],
    answers: {
      situation: '英語の点数を上げたくて、通学の電車で単語を覚えることにした',
      result: '3か月続いて、机に向かうより電車のほうが自分には合っていた',
    },
  },
]

const SAMPLE_ID = 'sample-'
export const isSample = (seed: Seed) => seed.id.startsWith(SAMPLE_ID)

export function createSampleData(userId: string, today: string): { seeds: Seed[]; prDrafts: PrDraft[] } {
  const seeds = SAMPLES.map(({ daysAgo, answers, ...rest }, i): Seed => {
    const id = `${SAMPLE_ID}${i + 1}`
    const occurred_on = addDays(today, -daysAgo)
    const at = `${occurred_on}T14:${String(59 - i).padStart(2, '0')}:00.000Z`
    const base = { user_id: userId, created_at: at, updated_at: at }
    return {
      ...base, id, occurred_on, ...rest,
      answers: (Object.entries(answers) as [Star, string][]).map(([star, body]) => ({
        ...base, id: `${id}-${star}`, seed_id: id, star, question: QUESTIONS[star], body, answered_on: occurred_on,
      })),
    }
  })
  const at = `${addDays(today, -3)}T12:00:00.000Z`
  return {
    seeds,
    prDrafts: [
      {
        id: 'sample-pr-1',
        user_id: userId,
        kind: 'gakuchika',
        target_length: 300,
        strength: '課題解決',
        target_company: null,
        writing_style: 'desu',
        sections: [
          { role: 'opening', text: '学生時代に力を入れたのは、ゼミのグループワークです。' },
          { role: 'situation', text: '「ゼミのグループワークで、調査テーマの意見が真っ二つに割れた」ことがありました。' },
          { role: 'task', text: '「同じ話のくり返しで、30分たっても何も決まらなかった」という状況でした。' },
          { role: 'action', text: 'そこで私は、「それぞれの主張と理由を付箋に書き出して並べてみた」のです。' },
          { role: 'result', text: 'すると、「割れていたのは結論じゃなくて前提だと気づいて、その日のうちに決まった」という結果になりました。' },
          { role: 'closing', text: 'この課題解決の力を、仕事でも活かしていきたいです。' },
        ],
        seed_ids: ['sample-3'],
        created_at: at,
        updated_at: at,
      },
    ],
  }
}
