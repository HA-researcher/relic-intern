import { fromDateKey, toDateKey } from '@/lib/date'

/** 価格と期間は仮説。買い切りで、自動更新はしない */
export const PASS_MONTHS = 1
export const PASS_PRICE = '500円'

/** 購入日から PASS_MONTHS か月後の同じ日。その月に同じ日がなければ月末にする */
export function passUntilFrom(today: string) {
  const d = fromDateKey(today)
  const lastDay = new Date(d.getFullYear(), d.getMonth() + PASS_MONTHS + 1, 0).getDate()
  return toDateKey(new Date(d.getFullYear(), d.getMonth() + PASS_MONTHS, Math.min(d.getDate(), lastDay)))
}

/** 期限の当日までは有効 */
export const isPassActive = (passUntil: string | null, today: string): passUntil is string =>
  passUntil !== null && passUntil >= today

/** 年をまたぐことがあるので、年も出す */
export const formatPassUntil = (key: string) =>
  new Intl.DateTimeFormat('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' }).format(fromDateKey(key))
