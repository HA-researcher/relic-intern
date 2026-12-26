import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { LoadError, Loading } from '@/components/LoadState'
import { Button } from '@/components/ui/button'
import { useSeeds } from '@/data/hooks'
import { cn } from '@/lib/utils'
import type { Seed } from '@/types'

/** 風景を、本文の左右の余白まで広げて画面の上に置く */
export const SCENE = '-mx-5 -mt-6 w-[calc(100%+2.5rem)] md:mx-0 md:mt-0 md:w-full md:rounded-2xl'

/** スマホでは画面の高さいっぱいに広げ、Actions を親指の届く下寄りに置く */
export function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex min-h-[calc(100dvh-7.5rem-env(safe-area-inset-bottom))] flex-col md:min-h-0', className)}>
      {children}
    </div>
  )
}

export function Actions({ children }: { children: ReactNode }) {
  return <div className="mt-auto flex flex-col gap-2 pt-8">{children}</div>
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
