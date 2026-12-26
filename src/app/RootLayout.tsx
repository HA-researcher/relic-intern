import { useMemo } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { Meadow } from '@/components/meadow/Meadow'
import type { PlantInput } from '@/components/meadow/engine'
import { usePrDrafts, useSeeds } from '@/data/hooks'
import { stageOf } from '@/lib/stage'
import { useAuth } from './auth'

/** 花畑を見せる画面。ほかの画面では、読みやすいように薄く覆う */
const OPEN = /^\/(login|seeds\/[^/]+\/planted)?$/

/** ログイン前に見せる花畑 */
const GREETING: PlantInput[] = [
  { id: 'b', stage: 'seed' },
  { id: 'f', stage: 'seed' },
  { id: 'd', stage: 'sprout' },
  { id: 'g', stage: 'bud' },
  { id: 'c', stage: 'flower' },
  { id: 'e', stage: 'flower' },
  { id: 'a', stage: 'flower' },
]

export function RootLayout() {
  const { profile } = useAuth()
  const { data: seeds, isError } = useSeeds()
  const { data: drafts } = usePrDrafts()
  const { pathname } = useLocation()
  const plants = useMemo(
    () => (profile ? (seeds ?? []).map((s) => ({ id: s.id, stage: stageOf(s, drafts ?? []) })) : GREETING),
    [profile, seeds, drafts],
  )
  return (
    <Meadow plants={plants} ready={!profile || isError || (!!seeds && !!drafts)} open={OPEN.test(pathname)}>
      <Outlet />
      <ScrollRestoration />
    </Meadow>
  )
}
