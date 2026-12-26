import { seedTitle } from '@/lib/stage'
import { STARS, type Seed } from '@/types'

/** 2行目以降を字下げして、改行のある言葉でも箇条書きの1項目に収める */
const item = (label: string, text: string) => `- ${label}：${text.replace(/\r?\n/g, '\n  ')}`

/** タネ1つ分。回答とメモは本人の言葉なので、原文のまま出す */
export function seedToMarkdown(seed: Seed) {
  const lines = [`## ${seedTitle(seed)}`, '', item('日付', seed.occurred_on)]
  if (seed.tags.length > 0) lines.push(item('強み', seed.tags.join('、')))
  if (seed.memos.length > 0) lines.push(item('メモ', seed.memos.join('、')))
  for (const { id, label } of STARS) {
    for (const answer of seed.answers.filter((a) => a.star === id)) lines.push(item(label, answer.body))
  }
  if (seed.body) lines.push(item('振り返り文', seed.body))
  return lines.join('\n')
}

/** ほかの AI にそのまま貼れるように、依頼文と記録を1つにまとめる */
export function toMarkdown(seeds: Seed[], requirements: string) {
  const wanted = requirements.trim()
  return [
    '# AIへのお願い',
    [
      wanted
        ? '次の「会社が求めること」に合う経験を、「経験の記録」から3つまで選び、選んだ理由も書いてください。'
        : '自己PRに使えそうな経験を、「経験の記録」から3つまで選び、選んだ理由も書いてください。',
      '',
      '- 記録にない事実は足さないでください。足りないことは、私に質問してください。',
      `- メモと、${STARS.map((s) => s.label).join('、')}は私の言葉です。引用するときは書き換えないでください。`,
      '- 振り返り文は AI が整えた文を含むので、参考にだけ使ってください。',
    ].join('\n'),
    ...(wanted ? ['# 会社が求めること', wanted] : []),
    '# 経験の記録',
    ...seeds.map(seedToMarkdown),
  ].join('\n\n') + '\n'
}
