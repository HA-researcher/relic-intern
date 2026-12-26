import type { Stage } from '@/lib/stage'
import { cn } from '@/lib/utils'
import { PlantShape } from './Plant'

/** 植物を植える場所 [x, 根元の y, 大きさ]。スマホで左右が切れても残るよう、中央から順に埋める */
const PLOTS: [number, number, number][] = [
  [396, 290, 2.3], [492, 284, 2.1], [300, 286, 2.15], [572, 291, 2.2], [216, 291, 2.1],
  [446, 254, 1.4], [346, 252, 1.4], [532, 253, 1.35], [256, 254, 1.35],
  [660, 286, 2], [136, 287, 2], [616, 252, 1.3], [178, 254, 1.3],
]
const MAX_PLANTS = PLOTS.length

/** 雑木林の輪郭。丸い木を1筆ずつ */
const TREES = 'M604 176C598 168 606 160 613 163 614 152 630 150 634 159 644 155 651 164 645 172 M625 178V166 M654 180C649 171 659 163 666 168 671 159 685 163 684 172 690 174 690 180 686 182 M670 183V172 M150 190C143 182 152 173 160 177 163 167 178 168 180 177 188 176 191 185 186 190 M170 194V180'
const GRASS = [[52, 304], [124, 312], [258, 310], [350, 313], [442, 308], [536, 313], [622, 309], [700, 312], [762, 303]]

/**
 * 絵日記の絵の欄。ペンで描いた畑で、夜は月、昼は太陽が出る。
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
      className={cn('pointer-events-none block h-52 w-full border border-print select-none md:h-64', className)}
    >
      <g transform="translate(0 34)">
        <circle cx="563" cy="86" r="23" className="fill-orb" />
        <path d="M561 62C574 61 584 71 584 84S574 108 560 107 537 97 538 83 547 63 563 62" className="fill-none stroke-foreground" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      <path d="M0 226C120 196 230 212 340 214S640 186 800 216V320H0Z" className="fill-hill" />
      <g className="fill-none stroke-foreground" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 196C40 176 74 172 108 182 146 192 170 190 206 192 262 186 292 168 338 176 372 182 392 190 424 189 470 186 498 168 548 172 590 178 640 180 690 184 730 178 764 172 800 180" />
        <path d={TREES} />
        <path d="M-4 221C60 204 118 206 180 210M198 211C262 214 320 216 392 212M410 211C500 204 590 198 640 201M660 203C710 206 760 208 804 214" />
        {/* 畝 */}
        <path d="M44 262C120 256 170 260 226 258M270 259C340 254 410 260 470 257M500 257C560 253 640 259 742 256" className="stroke-print opacity-60" />
        <path d="M16 298C90 290 150 296 236 294M262 295C350 289 420 297 520 293M548 294C620 290 700 297 786 292" className="stroke-print opacity-60" />
      </g>

      {plants.map(({ stage, plot: [x, y, s] }, i) => (
        <g key={`${x}-${y}`} transform={`translate(${x - 24 * s} ${y - 37 * s}) scale(${s})`}>
          <path d="M14 39.5H21M25 39H33" className="stroke-soil" strokeWidth="1.4" strokeLinecap="round" />
          <g className={stage === 'seed' ? undefined : 'sway'} style={{ animationDelay: `${-i * 1.7}s` }}>
            <PlantShape stage={stage} />
          </g>
        </g>
      ))}

      <g className="fill-none stroke-print" strokeWidth="1.5" strokeLinecap="round">
        {GRASS.map(([x, y]) => <path key={x} d={`M${x} ${y}l-6-13M${x + 4} ${y}l1-18M${x + 8} ${y}l7-12`} />)}
      </g>
    </svg>
  )
}
