/** 日付は端末のタイムゾーンで 'YYYY-MM-DD' として扱う（Postgres の date 型に対応） */
export function toDateKey(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function fromDateKey(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

const NIGHT_ENDS_AT = 4

/** 寝る前の記録用。日付が変わっても朝4時までは「今日」を前日として扱う */
export function journalToday(now = new Date()) {
  const d = new Date(now)
  if (d.getHours() < NIGHT_ENDS_AT) d.setDate(d.getDate() - 1)
  return toDateKey(d)
}

export function addDays(key: string, days: number) {
  const d = fromDateKey(key)
  d.setDate(d.getDate() + days)
  return toDateKey(d)
}

export const formatDate = (key: string) =>
  new Intl.DateTimeFormat('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' }).format(fromDateKey(key))

export const formatMonth = (d: Date) =>
  new Intl.DateTimeFormat('ja-JP', { year: 'numeric', month: 'long' }).format(d)

/** 日曜始まりの月カレンダー。月初より前は null */
export function monthCells(year: number, month: number): (string | null)[] {
  const lead = new Date(year, month, 1).getDay()
  const days = new Date(year, month + 1, 0).getDate()
  return [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: days }, (_, i) => toDateKey(new Date(year, month, i + 1))),
  ]
}
