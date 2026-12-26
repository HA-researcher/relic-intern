import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { LoadError, Loading } from '@/components/LoadState'
import { Button } from '@/components/ui/button'
import { useSeeds } from '@/data/hooks'
import { cn } from '@/lib/utils'
import type { Seed } from '@/types'

/** 画面のいちばん上の、日付とタネの数 */
export function PageStrip({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 text-sm font-bold">
      <p>{left}</p>
      <p>{right}</p>
    </div>
  )
}

/**
 * スマホでは画面の高さいっぱいに広げ、Actions を親指の届く下寄りに置く。
 * meadow を付けると花畑を見せる画面になり、Actions は土の上に載る
 */
export function Screen({ children, meadow }: { children: ReactNode; meadow?: boolean }) {
  return (
    <div className={cn('flex min-h-[calc(100dvh-6.5rem-var(--bar,0px)-env(safe-area-inset-bottom))] flex-col', meadow ? 'on-meadow md:min-h-[calc(100dvh-5rem-var(--bar,0px))]' : 'md:min-h-0')}>
      {children}
    </div>
  )
}

export function Actions({ children }: { children: ReactNode }) {
  return <div data-actions className="mt-auto flex flex-col gap-1 pt-8">{children}</div>
}

/** URL の id からタネを読み、読み込み中、失敗、見つからないときの表示を引き受ける */
export function WithSeed({ id, children }: { id?: string; children: (seed: Seed, seeds: Seed[]) => ReactNode }) {
  const { data: seeds, isError, refetch } = useSeeds()
  if (!seeds) {
    return isError
      ? <LoadError message="タネを読み込めませんでした。" onRetry={() => void refetch()} />
      : <Loading />
  }
  const seed = seeds.find((s) => s.id === id)
  if (!seed) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">このタネは見つかりませんでした</h1>
        <p className="text-muted-foreground">削除されたか、URL が違うようです。</p>
        <Button asChild variant="secondary"><Link to="/seeds">タネ一覧へ</Link></Button>
      </div>
    )
  }
  return children(seed, seeds)
}
