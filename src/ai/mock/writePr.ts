import { countChars } from '@/lib/utils'
import { STARS, type PrConditions, type PrSection, type Seed, type Star } from '@/types'
import type { AiWriter } from '../writer'

/** 引用1つ。text は本人の言葉の原文 */
interface Quote {
  seedIndex: number
  star: Star
  text: string
}

/** 文字数が足りないときに、先に入れる順。経験の芯になる「行動」を最優先にする */
const PRIORITY: Star[] = ['action', 'result', 'situation', 'task']
const LEADS = ['', 'また、', 'さらに、']

const pick = <T>(variants: T[], attempt: number) => variants[attempt % variants.length]

/** 回答がまだないタネは、メモの単語を「状況」として引用する */
function quotesOf(seed: Seed, seedIndex: number): Quote[] {
  const answers = seed.answers
    .filter((a) => a.body.trim())
    .map((a) => ({ seedIndex, star: a.star, text: a.body }))
  if (answers.length > 0) return answers
  return seed.memos.filter((m) => m.trim()).map((text) => ({ seedIndex, star: 'situation', text }))
}

/** 1つ目のタネの行動と結果 → ほかのタネの行動 → 残り、の順に並べる */
function byPriority(quotes: Quote[]) {
  const rank = ({ seedIndex, star }: Quote) => {
    const p = PRIORITY.indexOf(star)
    return seedIndex === 0 && p <= 1 ? p : 2 + p * 10 + seedIndex
  }
  return [...quotes].sort((a, b) => rank(a) - rank(b))
}

/** 引用の前後につける言葉。事実は足さず、段落の役割だけを示す */
function connect(star: Star, quoted: string, desu: boolean, attempt: number, hasContext: boolean, isFirst: boolean) {
  switch (star) {
    case 'situation':
      return pick([
        `${quoted}という場面が${desu ? 'ありました' : 'あった'}。`,
        `きっかけは、${quoted}という出来事${desu ? 'でした' : 'だった'}。`,
        `始まりは、${quoted}という状況${desu ? 'でした' : 'だった'}。`,
      ], attempt)
    case 'task':
      return pick([
        `向き合っていた課題は、${quoted}ということ${desu ? 'です' : 'だ'}。`,
        `課題は、${quoted}ということ${desu ? 'でした' : 'だった'}。`,
        `当時は、${quoted}という課題が${desu ? 'ありました' : 'あった'}。`,
      ], attempt)
    case 'action':
      return `${hasContext ? 'そこで' : ''}私は、` + pick([
        `${quoted}という行動を${desu ? 'とりました' : 'とった'}。`,
        `${quoted}という形で${desu ? '動きました' : '動いた'}。`,
        `${quoted}という方法を${desu ? '選びました' : '選んだ'}。`,
      ], attempt)
    case 'result': {
      const from = hasContext ? 'この経験' : isFirst ? '経験' : '別の経験'
      return pick([
        `${from}から得たものは、${quoted}ということ${desu ? 'です' : 'だ'}。`,
        `${from}の結果と学びは、${quoted}ということ${desu ? 'です' : 'だ'}。`,
        `${from}を振り返ると、${quoted}という言葉に${desu ? '行き着きます' : '行き着く'}。`,
      ], attempt)
    }
  }
}

function opening({ kind, strength, writing_style }: PrConditions, attempt: number) {
  const end = writing_style === 'desu' ? 'です' : 'だ'
  if (kind === 'gakuchika') {
    const experience = strength ? `${strength}を活かした経験` : '次の経験'
    return pick([
      `学生時代に力を入れたのは、${experience}${end}。`,
      `私が学生時代に打ち込んだのは、${experience}${end}。`,
    ], attempt)
  }
  if (!strength) return `私らしさが表れているのは、次の経験${end}。`
  return pick([`私の強みは、${strength}${end}。`, `私には、${strength}という強みが${end === 'です' ? 'あります' : 'ある'}。`], attempt)
}

function closing({ kind, target_company, writing_style }: PrConditions, attempt: number) {
  const place = target_company?.trim() || '仕事'
  const what = kind === 'gakuchika' ? 'この経験で得た学び' : 'この強み'
  const desu = writing_style === 'desu'
  const show = kind === 'gakuchika' ? '役立てたい' : '発揮したい'
  return pick([
    `${what}を、${place}でも活かしたい${desu ? 'です' : ''}。`,
    `${place}でも、${what}を${show}${desu ? 'と考えています' : 'と考えている'}。`,
  ], attempt)
}

function compose(quotes: Quote[], conditions: PrConditions, attempt: number): PrSection[] {
  const sections: PrSection[] = [{ role: 'opening', text: opening(conditions, attempt) }]
  const desu = conditions.writing_style === 'desu'
  let episodes = 0
  for (const seedIndex of [...new Set(quotes.map((q) => q.seedIndex))].sort()) {
    let hasContext = false
    for (const { id: star } of STARS) {
      const quoted = quotes
        .filter((q) => q.seedIndex === seedIndex && q.star === star)
        .map((q) => `「${q.text}」`)
        .join('')
      if (!quoted) continue
      const lead = hasContext ? '' : (LEADS[episodes] ?? 'さらに、')
      sections.push({ role: star, text: lead + connect(star, quoted, desu, attempt, hasContext, episodes === 0) })
      hasContext = true
    }
    episodes++
  }
  sections.push({ role: 'closing', text: closing(conditions, attempt) })
  return sections
}

/** 文字数に余裕があるときだけ足す文 */
function addExtras(sections: PrSection[], { writing_style, target_length }: PrConditions) {
  const desu = writing_style === 'desu'
  const extras: [PrSection['role'], string][] = [
    ['opening', `当時の自分の言葉とともに、具体的に${desu ? 'お伝えします' : '伝える'}。`],
    ['closing', `新しい環境でも、まず自分にできることを考えて${desu ? '行動していきます' : '行動していく'}。`],
  ]
  return extras.reduce((current, [role, sentence]) => {
    const next = current.map((s) => (s.role === role ? { ...s, text: s.text + sentence } : s))
    return lengthOf(next) <= target_length ? next : current
  }, sections)
}

const lengthOf = (sections: PrSection[]) => countChars(sections.map((s) => s.text).join(''))

/**
 * 本人の言葉を「」で原文のまま引用し、つなぎの言葉だけを足す。
 * 上限に収まらない回答は、途中で切らずに丸ごと外す。
 */
export const writePr: AiWriter['writePr'] = async (seeds, conditions, attempt) => {
  let chosen: Quote[] = []
  // 入らない回答があっても止めずに、残りの短い回答を試す
  for (const quote of byPriority(seeds.flatMap(quotesOf))) {
    const next = [...chosen, quote]
    if (lengthOf(compose(next, conditions, attempt)) <= conditions.target_length) chosen = next
  }
  const sections = compose(chosen, conditions, attempt)
  // 引用が1つも入らないときは、つなぎの言葉だけでふくらませない
  return chosen.length > 0 ? addExtras(sections, conditions) : sections
}
