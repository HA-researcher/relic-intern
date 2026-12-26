import { cn } from '@/lib/utils'
import { STAGE_LABEL, type Stage } from '@/lib/stage'

const LEAF = 'M0 0C-1-6-6-9-13-8-13-2-7 2 0 0Z'

/** 土から上の部分だけ。48×48 の座標で、根元は (24, 36) */
export function PlantShape({ stage }: { stage: Stage }) {
  const grown = stage !== 'seed'
  const tall = stage === 'bud' || stage === 'flower'
  return (
    <>
      {!grown && <ellipse cx="24" cy="35" rx="5" ry="6.5" transform="rotate(18 24 35)" className="fill-kernel" />}
      {grown && (
        <g className="fill-leaf">
          <path d={tall ? 'M24 36V14' : 'M24 36V22'} className="stroke-leaf" strokeWidth="2.4" strokeLinecap="round" />
          <path d={LEAF} transform={tall ? 'translate(24 31)' : 'translate(24 25)'} />
          <path d={LEAF} transform={tall ? 'translate(24 26) scale(-1 1)' : 'translate(24 23) scale(-1 1)'} />
        </g>
      )}
      {stage === 'bud' && <path d="M24 4c5 4 5 10 0 13-5-3-5-9 0-13Z" className="fill-petal" />}
      {stage === 'flower' && (
        <g transform="translate(24 12)">
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cy="-5.5" rx="4" ry="5" transform={`rotate(${r})`} className="fill-petal" />
          ))}
          <circle r="3" className="fill-kernel" />
        </g>
      )}
    </>
  )
}

/** タネの成長段階を表す絵。一覧、カレンダー、達成画面で共通して使う */
export function Plant({ stage, className }: { stage: Stage; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" role="img" aria-label={STAGE_LABEL[stage]} className={cn('size-10 shrink-0', className)}>
      <path d="M5 43c4-7 11-9 19-9s15 2 19 9Z" className="fill-soil" />
      <PlantShape stage={stage} />
    </svg>
  )
}
