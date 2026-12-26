import { Link } from 'react-router'
import { Plant } from '@/components/Plant'
import { SampleButton } from '@/components/SampleButton'
import { Button } from '@/components/ui/button'
import { formatDate, formatMonth, fromDateKey } from '@/lib/date'
import type { Seed } from '@/types'

interface Word {
  key: string
  seedId: string
  date: string
  /** メモには質問がない */
  question?: string
  body: string
}

/** 本人が書いた言葉を、新しい順に。答えのないタネは、メモの言葉を出す */
function wordsOf(seeds: Seed[]): Word[] {
  return seeds
    .flatMap((seed): Word[] =>
      seed.answers.length > 0
        ? seed.answers.map((a) => ({ key: a.id, seedId: seed.id, date: a.answered_on, question: a.question, body: a.body }))
        : [{ key: seed.id, seedId: seed.id, date: seed.occurred_on, body: seed.memos.join('、') }])
    .filter((w) => w.body)
    .sort((a, b) => b.date.localeCompare(a.date))
}

/** 自己肯定感モードの「言葉の記録」。AI の文は混ぜず、本人の言葉だけを並べる */
export function WordsList({ seeds }: { seeds: Seed[] }) {
  const words = wordsOf(seeds)
  if (words.length === 0)
    return (
      <div className="mt-10 grid justify-items-center gap-3 text-center">
        <Plant stage="seed" className="size-20" />
        <p className="font-bold">まだ言葉はありません</p>
        <p className="text-muted-foreground">今日の1問に答えると、ここに残ります。</p>
        <Button asChild size="lg"><Link to="/">今日の1問に答える</Link></Button>
        <SampleButton variant="ghost" />
      </div>
    )

  const months = new Map<string, Word[]>()
  for (const word of words) {
    const month = word.date.slice(0, 7)
    months.set(month, [...(months.get(month) ?? []), word])
  }
  return (
    <>
      <p className="mt-4 text-sm text-muted-foreground">これまでに{words.length}個の言葉が貯まりました</p>
      {[...months].map(([month, group]) => (
        <section key={month} className="mt-6">
          <h2 className="text-sm font-bold text-muted-foreground">{formatMonth(fromDateKey(`${month}-01`))}</h2>
          <ul className="divide-y">
            {group.map(({ key, seedId, date, question, body }) => (
              <li key={key}>
                <Link to={`/seeds/${seedId}`} className="block py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <p className="font-note text-xl leading-relaxed font-semibold break-words whitespace-pre-wrap">{body}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{[formatDate(date), question].filter(Boolean).join('　')}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
