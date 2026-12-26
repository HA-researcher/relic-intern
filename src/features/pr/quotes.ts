import { STARS, type PrDraft, type PrSection, type PrSectionRole, type Seed } from '@/types'

export const roleLabel = (role: PrSectionRole) =>
  role === 'opening' ? '書き出し' : role === 'closing' ? '結び' : STARS.find((s) => s.id === role)!.label

export interface TextPart {
  text: string
  /** 本人の言葉（「」で囲んで引用した部分） */
  quoted: boolean
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const wordsOf = (seed: Seed) => [...seed.answers.map((a) => a.body), ...seed.memos].filter((w) => w.trim())

/**
 * 段落を、本人の言葉とつなぎの言葉に分ける。
 * 回答の中に「」が含まれていても1つの引用になるよう、元の回答と一致する部分を先に探す。
 * タネが後から直されたり消されたりしても見分けられるよう、残りは「」で判断する。
 */
export function splitQuotes(text: string, seeds: Seed[]): TextPart[] {
  const known = seeds.flatMap(wordsOf).sort((a, b) => b.length - a.length).map((w) => `「${escape(w)}」`)
  return text
    .split(new RegExp(`(${[...known, '「(?:[^「」]|「[^「」]*」)*」'].join('|')})`))
    .map((part, i) => ({ text: part, quoted: i % 2 === 1 }))
    .filter((part) => part.text)
}

/** 段落が引用しているタネ */
export const sourceSeed = (text: string, seeds: Seed[]) =>
  seeds.find((seed) => wordsOf(seed).some((w) => text.includes(`「${w}」`)))

export const joinSections = (sections: PrSection[]) => sections.map((s) => s.text).join('\n')

/** 使ったタネの回答のうち、下書きに入っていないもの */
export function unusedAnswers(seed: Seed, draft: PrDraft) {
  const text = joinSections(draft.sections)
  return seed.answers.filter((a) => a.body.trim() && !text.includes(a.body))
}
