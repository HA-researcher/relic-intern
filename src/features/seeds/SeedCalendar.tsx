import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Plant } from '@/components/Plant'
import { Button } from '@/components/ui/button'
import { formatDate, formatMonth, fromDateKey, journalToday, monthCells, toDateKey } from '@/lib/date'
import { stageOf, type Stage } from '@/lib/stage'
import { cn } from '@/lib/utils'
import type { PrDraft, Seed } from '@/types'
import { SeedCard } from './SeedCard'
import { groupByDate } from './seedFilter'

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土']
const GROWTH: Stage[] = ['seed', 'sprout', 'bud', 'flower']

interface Props {
  seeds: Seed[]
  drafts: PrDraft[]
  /** 'YYYY-MM'。正しくなければ今月 */
  month: string | null
  /** 'YYYY-MM-DD'。選んでいなければ、その月のタネをすべて出す */
  day: string | null
  onChange: (next: { month: string; day: string | null }) => void
}

export function SeedCalendar({ seeds, drafts, month: monthParam, day, onChange }: Props) {
  const today = journalToday()
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(monthParam ?? '') ? monthParam! : today.slice(0, 7)
  const first = fromDateKey(`${month}-01`)
  const move = (diff: number) =>
    onChange({ month: toDateKey(new Date(first.getFullYear(), first.getMonth() + diff, 1)).slice(0, 7), day: null })

  const byDay = groupByDate(seeds, 10)
  const inMonth = groupByDate(seeds, 7).get(month) ?? []
  const selected = day?.startsWith(month) && byDay.has(day) ? day : null
  const shown = selected ? byDay.get(selected)! : inMonth
  const nearest = seeds[0]?.occurred_on.slice(0, 7)

  return (
    <>
      <div className="mt-4 rounded-2xl border bg-card p-2 md:p-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon" aria-label="前の月" onClick={() => move(-1)}>
            <ChevronLeft aria-hidden className="size-5" />
          </Button>
          <h2 aria-live="polite" className="font-bold">{formatMonth(first)}</h2>
          <Button
            variant="ghost"
            size="icon"
            aria-label="次の月"
            disabled={month >= today.slice(0, 7)}
            onClick={() => move(1)}
          >
            <ChevronRight aria-hidden className="size-5" />
          </Button>
        </div>
        <div aria-hidden className="grid grid-cols-7 py-1 text-center text-xs text-muted-foreground">
          {WEEKDAYS.map((w) => <span key={w}>{w}</span>)}
        </div>
        <div className="grid grid-cols-7">
          {monthCells(first.getFullYear(), first.getMonth()).map((date, i) => {
            if (!date) return <span key={`blank-${i}`} />
            const items = byDay.get(date) ?? []
            const number = (
              <span className={cn('text-xs tabular-nums', date === today && 'font-bold text-primary underline underline-offset-4')}>
                {Number(date.slice(8))}
              </span>
            )
            if (items.length === 0)
              return (
                <div
                  key={date}
                  aria-current={date === today ? 'date' : undefined}
                  className="flex h-16 flex-col items-center pt-1.5 text-muted-foreground"
                >
                  {number}
                </div>
              )
            const stages = items.map((s) => stageOf(s, drafts))
            return (
              <button
                key={date}
                type="button"
                aria-label={`${formatDate(date)}、${items.length}件`}
                aria-current={date === today ? 'date' : undefined}
                aria-pressed={date === selected}
                onClick={() => onChange({ month, day: date === selected ? null : date })}
                className={cn(
                  'relative flex h-16 flex-col items-center gap-0.5 rounded-xl pt-1.5 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring',
                  date === selected && 'bg-accent ring-2 ring-primary',
                )}
              >
                {number}
                {/* 複数ある日は、いちばん育っているタネの絵で表す */}
                <Plant stage={GROWTH.findLast((g) => stages.includes(g))!} className="size-8" />
                {items.length > 1 && (
                  <span className="absolute bottom-1 left-1/2 ml-1.5 grid size-5 place-content-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {items.length}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <section className="mt-6">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-muted-foreground">
            {selected ? formatDate(selected) : formatMonth(first)}のタネ・{shown.length}件
          </h2>
          {selected && (
            <Button variant="ghost" onClick={() => onChange({ month, day: null })}>この月をすべて見る</Button>
          )}
        </div>
        <ul className="mt-2 grid gap-3">
          {shown.map((seed) => (
            <li key={seed.id}><SeedCard seed={seed} drafts={drafts} /></li>
          ))}
        </ul>
        {shown.length === 0 && nearest && (
          <Button variant="outline" className="w-full" onClick={() => onChange({ month: nearest, day: null })}>
            {formatMonth(fromDateKey(`${nearest}-01`))}のタネを見る
          </Button>
        )}
      </section>
    </>
  )
}
