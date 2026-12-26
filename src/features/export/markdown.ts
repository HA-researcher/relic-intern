import { seedTitle } from '@/lib/stage'
import { ASPECTS, STARS, type Seed } from '@/types'

/** 書き出して何をするか。AI への依頼文が変わる */
export type Purpose = 'match' | 'tidy' | 'move'

export const RECORDS_HEADING = '# 経験の記録'
export const LABELS = { id: 'ID', date: '日付', aspects: '観点', tags: '強み', memos: 'メモ', memo: 'メモ（区切らない）', body: '振り返り文' } as const
export const QUESTION_SUFFIX = 'の質問'

/** 2行目以降を字下げして、改行のある言葉でも箇条書きの1項目に収める。取り込むときに元へ戻す */
const item = (label: string, text: string) => `- ${label}：${text.replace(/\r?\n/g, '\n  ')}`

/** タネ1つ分。回答とメモは本人の言葉なので、原文のまま出す */
export function seedToMarkdown(seed: Seed) {
  const lines = [
    `## ${seedTitle(seed).replace(/\s*\n\s*/g, ' ')}`,
    '',
    item(LABELS.id, seed.id),
    item(LABELS.date, seed.occurred_on),
  ]
  const aspects = ASPECTS.filter((a) => seed.aspects.includes(a.id)).map((a) => a.label)
  if (aspects.length > 0) lines.push(item(LABELS.aspects, aspects.join('、')))
  if (seed.tags.length > 0) lines.push(item(LABELS.tags, seed.tags.join('、')))
  // 「、」を含むメモは、取り込むときに分かれないように1つずつ書く
  if (seed.memos.some((m) => /[、\r\n]/.test(m))) lines.push(...seed.memos.map((m) => item(LABELS.memo, m)))
  else if (seed.memos.length > 0) lines.push(item(LABELS.memos, seed.memos.join('、')))
  for (const { id, label } of STARS) {
    for (const answer of seed.answers.filter((a) => a.star === id)) {
      lines.push(item(`${label}${QUESTION_SUFFIX}（${answer.answered_on}）`, answer.question), item(label, answer.body))
    }
  }
  if (seed.body !== null) lines.push(item(LABELS.body, seed.body))
  return lines.join('\n')
}

const OWN_WORDS = `メモと、${STARS.map((s) => s.label).join('、')}は私の言葉です。`

function matchRequest(wanted: string) {
  return [
    '# AIへのお願い',
    [
      wanted
        ? '次の「会社が求めること」に合う経験を、「経験の記録」から3つまで選び、選んだ理由も書いてください。'
        : '自己PRに使えそうな経験を、「経験の記録」から3つまで選び、選んだ理由も書いてください。',
      '',
      '- 記録にない事実は足さないでください。足りないことは、私に質問してください。',
      `- ${OWN_WORDS}引用するときは書き換えないでください。`,
      '- 振り返り文は AI が整えた文を含むので、参考にだけ使ってください。',
    ].join('\n'),
    ...(wanted ? ['# 会社が求めること', wanted] : []),
  ]
}

/** 取り込める形の説明。見出しの行をそのまま書くと、取り込むときに記録と見分けられないので、文の中で示す */
const FORMAT = [
  `- 最初の行は「${RECORDS_HEADING}」。記録1件ごとに「## 見出し」を置き、その下に「- 項目名：内容」を1行ずつ並べる。`,
  `- 項目名は、${[LABELS.id, LABELS.date, LABELS.aspects, LABELS.tags, LABELS.memos, LABELS.memo].join('、')}、${STARS.map((s) => `${s.label}${QUESTION_SUFFIX}（日付）、${s.label}`).join('、')}、${LABELS.body}。元の記録にない項目は書かない。`,
  '- 日付は 2026-01-31 の形。項目名のあとの「：」は全角のまま。',
  '- 内容が2行以上のときは、2行目からの行頭に半角スペースを2つ入れる。',
].join('\n')

const TIDY_REQUEST = [
  '# AIへのお願い',
  [
    '「経験の記録」から、内容が重なるものや、あとで振り返る手がかりにならないものを外してください。',
    '',
    '- 迷うものは残してください。小さな経験でも、自分で考えたり動いたりしたことは残してください。',
    `- ${OWN_WORDS}残す記録は、IDも含めて一字も変えないでください。まとめたり、足したりもしないでください。`,
    '- 残す記録は、下の「返す形式」のとおりに、1つのコードブロックに入れて返してください。省略せず、すべて書いてください。',
    '- 外した記録の見出しと理由は、コードブロックの外に書いてください。',
  ].join('\n'),
  '# 返す形式',
  FORMAT,
]

/** AI への依頼文。引き継ぎでは空になる */
export function requestText(purpose: Purpose, requirements = '') {
  if (purpose === 'move') return ''
  return (purpose === 'match' ? matchRequest(requirements.trim()) : TIDY_REQUEST).join('\n\n')
}

/** ほかの AI にそのまま貼れるように、依頼文と記録を1つにまとめる。引き継ぎでは記録だけにする */
export function toMarkdown(seeds: Seed[], purpose: Purpose, requirements = '') {
  return [requestText(purpose, requirements), RECORDS_HEADING, ...seeds.map(seedToMarkdown)].filter(Boolean).join('\n\n') + '\n'
}
