import { fromDateKey, toDateKey } from '@/lib/date'
import { seedTitle } from '@/lib/stage'
import { ASPECTS, STARS, type ImportedSeed, type Seed } from '@/types'
import { LABELS, QUESTION_SUFFIX, RECORDS_HEADING } from './markdown'

type Item = { label: string; text: string }

/** AI が「:」や太字に変えることがあるので、少しの揺れは受け入れる */
const PLAIN_ITEM = /^[-*] +([^：:*]+)(?:：|: ?)(.*)$/
const BOLD_ITEM = /^[-*] +\*\*([^：:*]+)(?:\*\*(?:：|: ?)|[：:]\*\* ?)(.*)$/
const QUESTION = new RegExp(`^(.+)${QUESTION_SUFFIX}(?:[（(](.+)[）)])?$`)

const isDate = (key: string) => /^\d{4}-\d{2}-\d{2}$/.test(key) && toDateKey(fromDateKey(key)) === key
const split = (text = '') => text.split('、').map((w) => w.trim()).filter(Boolean)

/** 「経験の記録」の見出しから、次の大見出しまで。見出しがなければ全体を読む */
function recordLines(text: string) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  const start = lines.findIndex((l) => l.trimEnd() === RECORDS_HEADING)
  if (start < 0) return lines
  const rest = lines.slice(start + 1)
  const end = rest.findIndex((l) => l.startsWith('# '))
  return end < 0 ? rest : rest.slice(0, end)
}

function readBlocks(text: string) {
  const blocks: { heading: string; items: Item[] }[] = []
  let current: Item | null = null
  // 空行は、続きの行があったときだけ本文に含める
  let blanks = 0
  for (const line of recordLines(text)) {
    const heading = /^##(?: (.*))?$/.exec(line)
    const found = PLAIN_ITEM.exec(line) ?? BOLD_ITEM.exec(line)
    if (heading) {
      blocks.push({ heading: (heading[1] ?? '').trim(), items: [] })
      current = null
    } else if (found && blocks.length > 0) {
      current = { label: found[1].trim(), text: found[2] }
      blocks[blocks.length - 1].items.push(current)
    } else if (current && line.startsWith('  ')) {
      current.text += '\n'.repeat(blanks + 1) + line.slice(2)
    } else if (line === '') {
      blanks++
      continue
    } else {
      current = null
    }
    blanks = 0
  }
  return blocks
}

/** 書き出した Markdown を読む。日付のない見出しは記録とみなさず、unreadable に数える */
export function parseMarkdown(text: string): { records: ImportedSeed[]; unreadable: number } {
  const records: ImportedSeed[] = []
  let unreadable = 0
  for (const { heading, items } of readBlocks(text)) {
    const get = (label: string) => items.find((i) => i.label === label)?.text
    const occurred_on = get(LABELS.date)?.trim() ?? ''
    if (!isDate(occurred_on)) {
      unreadable++
      continue
    }
    const whole = items.filter((i) => i.label === LABELS.memo && i.text.trim()).map((i) => i.text)
    const memos = whole.length > 0 ? whole : split(get(LABELS.memos))
    const answers: ImportedSeed['answers'] = []
    let asked: { star: string; question: string; date?: string } | null = null
    for (const { label, text: value } of items) {
      const question = QUESTION.exec(label)
      if (question) {
        asked = { star: question[1], question: value, date: question[2] }
        continue
      }
      const star = STARS.find((s) => s.label === label)
      if (!star || !value.trim()) continue
      const from = asked?.star === label ? asked : null
      answers.push({
        star: star.id,
        question: from?.question || star.hint,
        body: value,
        answered_on: from?.date && isDate(from.date) ? from.date : occurred_on,
      })
      asked = null
    }
    const record: ImportedSeed = {
      id: get(LABELS.id)?.trim() || null,
      occurred_on,
      // タイトルがないタネは、見出しにメモを並べて書き出している
      title: heading && heading !== memos.join('、') ? heading : null,
      memos,
      aspects: ASPECTS.filter((a) => split(get(LABELS.aspects)).includes(a.label)).map((a) => a.id),
      tags: split(get(LABELS.tags)),
      body: get(LABELS.body) ?? null,
      answers,
    }
    if (!record.title && memos.length === 0 && answers.length === 0) unreadable++
    else if (!record.id || !records.some((r) => r.id === record.id)) records.push(record)
  }
  return { records, unreadable }
}

/**
 * いまのタネと見比べる。すでにあるタネは上書きしないので、AI が言葉を変えていても原文が残る。
 * missing（取り込む内容にないタネ）は、同じ記録が1つでもあるときだけ出す。別の人や端末の記録で、全部を消す候補にしないため。
 */
export function compare(records: ImportedSeed[], seeds: Seed[]) {
  const existing = new Set<string>()
  const added = records.filter((record) => {
    const same = seeds.find((s) =>
      record.id
        ? s.id === record.id
        : s.occurred_on === record.occurred_on && seedTitle(s) === (record.title ?? record.memos.join('、')),
    )
    if (same) existing.add(same.id)
    return !same
  })
  return { added, existing: existing.size, missing: existing.size > 0 ? seeds.filter((s) => !existing.has(s.id)) : [] }
}
