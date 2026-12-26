import { useScene } from '@/lib/scene'
import { GROWTH, STAGE_LABEL, type Stage } from '@/lib/stage'
import { cn } from '@/lib/utils'
import { drawPlant, drawSeed, makeCanvas } from './meadow/draw'
import { kindOf, themeOf, type Kind, type MeadowTheme } from './meadow/themes'

const SIZE = 192
const drawn = new Map<string, string>()

/** 花畑と同じ描き方で、1本だけを土の断面に植えた絵 */
function draw(stage: Stage, kind: Kind, theme: MeadowTheme) {
  const key = [theme.id, stage, theme.kinds.indexOf(kind)].join()
  let url = drawn.get(key)
  if (url) return url
  const [canvas, g] = makeCanvas(SIZE, SIZE)
  g.scale(SIZE / 48, SIZE / 48)
  const [top, deep] = theme.seasons[0].soil[0]
  const y = 36
  drawPlant(g, {
    x: 24,
    y,
    height: stage === 'sprout' ? 36 : 25,
    radius: stage === 'bud' ? 12 : kind.type === 'butter' ? 9 : 10.5,
    growth: GROWTH[stage],
    kind,
    unit: stage === 'sprout' ? 0.6 : 0.5,
    lean: stage === 'sprout' ? 0 : 0.08,
    bend: 0,
    push: 0,
    nod: 0,
    variant: 2,
    leaf: '#4c8a68',
    leafLight: '#8cbf83',
  })
  const soil = g.createLinearGradient(0, y - 2, 0, 47)
  soil.addColorStop(0, top)
  soil.addColorStop(1, deep)
  g.fillStyle = soil
  g.beginPath()
  g.moveTo(5, y + 1)
  g.bezierCurveTo(14, y - 1.5, 34, y - 1.5, 43, y + 1)
  g.bezierCurveTo(42, 45, 34, 47.5, 24, 47.5)
  g.bezierCurveTo(14, 47.5, 6, 45, 5, y + 1)
  g.fill()
  g.strokeStyle = '#6f9f78'
  g.lineWidth = 1.4
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(5.5, y + 0.8)
  g.bezierCurveTo(14, y - 1.5, 34, y - 1.5, 42.5, y + 0.8)
  g.stroke()
  if (stage === 'seed') drawSeed(g, 24, 41, 0.8, 1)
  drawn.set(key, (url = canvas.toDataURL()))
  return url
}

/** タネの成長段階を表す挿絵。id を渡すと、花畑で咲いているのと同じ花になる */
export function Plant({ stage, id, className }: { stage: Stage; id?: string; className?: string }) {
  const theme = themeOf(useScene().theme)
  return (
    <img
      src={draw(stage, id ? kindOf(id, theme) : theme.kinds[0], theme)}
      alt={STAGE_LABEL[stage]}
      draggable={false}
      className={cn('size-10 shrink-0', className)}
    />
  )
}
