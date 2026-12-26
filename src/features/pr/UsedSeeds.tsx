import { Link } from 'react-router'
import { OwnWords } from '@/components/OwnWords'
import { seedTitle } from '@/lib/stage'
import type { PrDraft, Seed } from '@/types'
import { StarGap } from './parts'
import { unusedAnswers } from './quotes'

/** 下書きに使ったタネと、入りきらなかった言葉 */
export function UsedSeeds({ draft, seeds }: { draft: PrDraft; seeds: Seed[] }) {
  return (
    <section className="mt-10">
      <h2 className="text-lg font-bold">使ったタネ</h2>
      {seeds.length === 0 && (
        <p className="mt-2 text-sm text-muted-foreground">使ったタネは削除されています。文章は残りますが、作り直しはできません。</p>
      )}
      <ul className="mt-3 divide-y border-y">
        {seeds.map((seed) => {
          const unused = unusedAnswers(seed, draft)
          return (
            <li key={seed.id} className="py-3">
              <Link
                to={`/seeds/${seed.id}`}
                className="flex min-h-11 items-center rounded-md font-bold underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                {seedTitle(seed)}
              </Link>
              {unused.length > 0 && (
                <div className="pb-2 text-sm">
                  <p className="text-muted-foreground">この下書きに入っていない言葉</p>
                  <ul className="mt-1 grid gap-1 leading-loose">
                    {unused.map((a) => <li key={a.id} className="whitespace-pre-wrap"><OwnWords>{a.body}</OwnWords></li>)}
                  </ul>
                </div>
              )}
              <StarGap seed={seed} />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
