import type { Stage } from '@/lib/stage'
import { cn } from '@/lib/utils'
import { PlantShape } from './Plant'

/** 植物を植える場所 [x, 根元の y, 大きさ]。スマホで左右が切れても残るよう、中央から順に埋める */
const PLOTS: [number, number, number][] = [
  [392, 286, 1.5], [474, 280, 1.4], [310, 281, 1.4], [548, 284, 1.45], [232, 285, 1.45],
  [434, 258, 1.05], [350, 257, 1.05], [512, 256, 1], [272, 259, 1],
  [622, 276, 1.3], [160, 280, 1.3], [586, 254, 0.95], [196, 260, 0.95],
]
const MAX_PLANTS = PLOTS.length

const STARS = [[150, 78], [236, 120], [318, 66], [402, 104], [470, 58], [664, 128], [90, 132], [724, 70]]

/** 遠くの丘の木 [x, 根元の y, 大きさ] */
const TREES = [[178, 190, 1], [204, 188, 0.75], [612, 178, 1.1], [642, 180, 0.8], [96, 200, 0.9], [716, 178, 0.85]]

/** 手前の草むら [x, 大きさ] */
const GRASS = [[20, 1.1], [96, 0.8], [188, 1], [270, 0.75], [352, 0.95], [436, 0.8], [520, 1], [596, 0.8], [680, 1.1], [764, 0.9]]

/**
 * 月夜（昼テーマでは朝）の畑。空は塗らず、ページの背景につながる。
 * stages に本人のタネを新しい順で渡すと、その数と成長段階のまま畑に生える。
 */
export function Landscape({ stages = [], className }: { stages?: Stage[]; className?: string }) {
  const plants = stages.slice(0, MAX_PLANTS).map((stage, i) => ({ stage, plot: PLOTS[i] }))
  // 奥の植物から描いて、手前を重ねる
  plants.sort((a, b) => a.plot[1] - b.plot[1])
  return (
    <svg
      viewBox="0 0 800 320"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
      className={cn('pointer-events-none block h-52 w-full select-none md:h-64', className)}
    >
      <g className="hidden fill-orb opacity-60 dark:block">
        {STARS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" />)}
      </g>
      <circle cx="556" cy="96" r="25" className="fill-orb" />

      <path d="M0 214C110 168 210 172 330 200S560 158 800 190V320H0Z" className="fill-hill-far" />
      <g className="fill-hill-mid">
        {TREES.map(([x, y, s]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M-2 0H2V18H-2Z" />
            <path d="M0-42C14-34 17-10 0 4-17-10-14-34 0-42Z" />
          </g>
        ))}
        <path d="M0 232C130 204 250 224 390 226S640 196 800 224V320H0Z" />
      </g>
      <path d="M0 262C150 238 300 244 430 242S690 234 800 256V320H0Z" className="fill-hill-near" />

      {plants.map(({ stage, plot: [x, y, s] }, i) => (
        <g key={`${x}-${y}`} transform={`translate(${x - 24 * s} ${y - 36 * s}) scale(${s})`}>
          <ellipse cx="24" cy="37" rx="11" ry="3.2" className="fill-soil" />
          <g className={stage === 'seed' ? undefined : 'sway'} style={{ animationDelay: `${-i * 1.7}s` }}>
            <PlantShape stage={stage} />
          </g>
        </g>
      ))}

      <g className="stroke-leaf opacity-45" fill="none" strokeWidth="2.2" strokeLinecap="round">
        {GRASS.map(([x, s], i) => (
          <g key={x} transform={`translate(${x} 322) scale(${s})`}>
            <path
              d="M0 0C-1-12-5-19-11-24M3 0C3-14 4-23 3-32M6 0C7-11 11-17 17-21"
              className="sway"
              style={{ animationDelay: `${-i * 1.1}s` }}
            />
          </g>
        ))}
      </g>
    </svg>
  )
}
