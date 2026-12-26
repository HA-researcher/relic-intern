import { cn } from '@/lib/utils'
import { STAGE_LABEL, type Stage } from '@/lib/stage'

/** ペンの線と、少しずれて刷られた色。観察日記の挿絵のように見せる */
function Drawn({ d, color, transform }: { d: string; color: string; transform?: string }) {
  return (
    <g transform={transform}>
      <path d={d} className={color} transform="translate(1.1 .9)" />
      <path d={d} className="fill-none stroke-foreground" strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round" />
    </g>
  )
}

const FUTABA = 'M0 0C3-4 6-5 9-10 11-9 11.5-7 10-4.5 13-5.5 15.5-4.5 16-2.5 12 1 5 2 0 0Z'
const LEAF = 'M0 0C-2-4-6-6-9-4-9-6-11-7-12-6-13-2-10 4-4 4-1 4 0 2 0 0Z'

/** 土から上の部分だけ。あさがおの タネ、双葉、つぼみ、花。48×48 の座標で、根元は (24, 36) */
export function PlantShape({ stage }: { stage: Stage }) {
  if (stage === 'seed') return <Drawn d="M19 35.5C18 30 22 26.5 28 28.5 30.5 31 30 34 28.5 35.5 25 37 21.5 37 19 35.5Z" color="fill-kernel" />
  const line = 'fill-none stroke-foreground'
  if (stage === 'sprout')
    return (
      <>
        <path d="M24 37C23.2 32 24.8 28 24 23" className={line} strokeWidth="1.5" strokeLinecap="round" />
        <Drawn d={FUTABA} color="fill-leaf" transform="translate(24 23)" />
        <Drawn d={FUTABA} color="fill-leaf" transform="translate(24 23.4) scale(-.94 .96) rotate(-4)" />
      </>
    )
  return (
    <>
      <path d="M28.5 37 26.8 1" className={line} strokeWidth=".9" strokeLinecap="round" />
      <path d="M24 37C21 31 32 30 29.5 25S22 20 25.5 15 28 12 26 10" className={line} strokeWidth="1.4" strokeLinecap="round" />
      <Drawn d={LEAF} color="fill-leaf" transform="translate(23.5 32)" />
      <Drawn d={LEAF} color="fill-leaf" transform="translate(30 26) scale(-1 1) rotate(8)" />
      {stage === 'bud' ? (
        <>
          <Drawn d={LEAF} color="fill-leaf" transform="translate(24 19) scale(.8)" />
          <Drawn d="M25.5 12C21.5 9 23 3 27.5-.5 29.5 4 30 9 25.5 12Z" color="fill-petal" />
          <path d="M24 9C27 8 28.5 5 27.5 0" className={line} strokeWidth=".8" />
        </>
      ) : (
        <>
          <Drawn d="M25 1C31 0 35.5 4 35 10 35 16 30 19.5 24.5 19 18.5 18.5 15 14 15.5 9 16 4 20 1 25 1Z" color="fill-petal" />
          <path d="M25.2 10 25.4 2M25.2 10 33.6 7M25.2 10 30.5 16.8M25.2 10 20 16.6M25.2 10 17 6.8" className="stroke-background dark:stroke-foreground" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="25.2" cy="10" r="2.2" className="fill-background dark:fill-foreground" />
        </>
      )}
    </>
  )
}

/** タネの成長段階を表す挿絵。一覧、カレンダー、達成画面で共通して使う */
export function Plant({ stage, className }: { stage: Stage; className?: string }) {
  return (
    <svg viewBox="0 -2 48 48" role="img" aria-label={STAGE_LABEL[stage]} className={cn('size-10 shrink-0', className)}>
      <path d="M9 37.6C16 36.2 22 37.6 27 37S37 36.6 41 37.8" className="fill-none stroke-foreground" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M14 40.5H20M25 40H34M19 43H25" className="stroke-soil" strokeWidth="1.3" strokeLinecap="round" />
      <PlantShape stage={stage} />
    </svg>
  )
}
