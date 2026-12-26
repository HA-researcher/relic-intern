import type { AiWriter } from '../writer'

/** 最小実装（担当A が作り込む） */
export const reflect: AiWriter['reflect'] = async ({ memos, answers }) => {
  const words = [...memos, ...answers.map((a) => a.body)]
  return {
    title: words.slice(0, 2).join('、'),
    body: `今日のことを残しておく。${words.map((w) => `「${w}」`).join('')}`,
    tags: ['主体性'],
  }
}
