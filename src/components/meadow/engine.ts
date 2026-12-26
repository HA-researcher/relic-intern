import type { Stage } from '@/lib/stage'
import {
  alpha,
  blend,
  clamp,
  drawFlower,
  drawPlant,
  drawSeed,
  glow,
  leaf,
  lerp,
  makeCanvas,
  multiply,
  plantHeight,
  random,
  rgb,
  smooth,
  stem,
  TAU,
  type G,
} from './draw'
import { FALLING, kindOf, LIGHT, PALETTE, type FlowerType, type Kind, type Season } from './palette'
import { CLOUDS, moonAt, paintCloud, paintSky, type View } from './sky'

export interface PlantInput {
  id: string
  stage: Stage
}
export interface Scene {
  season: Season
  night: boolean
  /** ちょうちょと蛍。苦手な人がいるので、初期値はオフ */
  bugs: boolean
}

interface Plant {
  id: string
  kind: Kind
  slot: Slot
  target: number
  growth: number
  from: number
  /** 成長を始めてからの秒数。止まっているときは null */
  since: number | null
  /** 言葉の粒が届くまで、成長を待つ */
  waitUntil: number
  nod: number
  tip: [number, number]
}
interface Slot {
  x: number
  height: number
  lean: number
}
interface Grass {
  x: number
  h: number
  k: number
  lean: number
}
interface FieldFlower extends Grass {
  pick: number
  r: number
  variant: number
  side: number
}

const GROWTH: Record<Stage, number> = { seed: 0, sprout: 1, bud: 2, flower: 3 }
const GROW_SECONDS = 3.1
const GATHER_SECONDS = 5.6
const TURN_SECONDS = 4.4

/** 自分の植物を植える場所。タネの古い順に使い、あとから増えても前の花は動かない */
const slot = (x: number, height: number, lean: number): Slot => ({ x, height, lean })
const SLOTS: Slot[] = [
  slot(0.83, 0.37, -0.16),
  slot(0.14, 0.27, 0.12),
  slot(0.43, 0.3, 0.06),
  slot(0.665, 0.25, -0.08),
  slot(0.29, 0.36, 0.05),
  slot(0.93, 0.24, -0.05),
  slot(0.54, 0.21, 0.03),
  slot(0.075, 0.35, 0.05),
  slot(0.745, 0.31, -0.04),
  slot(0.215, 0.19, 0.06),
  slot(0.6, 0.35, -0.05),
  slot(0.36, 0.2, 0.04),
  slot(0.88, 0.17, -0.1),
]

const isFlower = (type: string): type is FlowerType => type !== 'sprig' && type !== 'spike' && type !== 'susuki'

/** 低い解像度の canvas に、花畑を粒の絵として描く。React からは Meadow.tsx を通して使う */
export function createMeadow(canvas: HTMLCanvasElement, still: boolean) {
  const out = canvas.getContext('2d')!
  let R = random(42)
  let view: View = { w: 0, h: 0, ground: 0, u: 1, portrait: true }
  let size = ''
  let scene: Scene = { season: 0, night: true, bugs: false }
  let previous = scene
  let plants: Plant[] = []
  let started = false
  let open = false
  let opened = false
  const waits = new Map<string, number>()
  let time = 0
  let tick = 0
  let gust = 0
  let turned = Infinity
  let gathered = Infinity
  const pointer = { x: -1e3, y: -1e3, push: 0, last: 0 }

  let field: FieldFlower[] = []
  let blades: Grass[][] = []
  let blurred: { x: number; y: number; r: number; pick: number; variant: number }[] = []
  let stars: { x: number; y: number; phase: number; b: number; big: boolean }[] = []
  let stones: { x: number; y: number; r: number; light: boolean }[] = []
  let noise = new Float32Array(0)
  let turnDelay = new Float32Array(0)
  let gatherDelay = new Float32Array(0)
  let image: ImageData
  const skies = new Map<string, ReturnType<typeof paintSky>>()
  const sprites = new Map<string, HTMLCanvasElement>()
  const farLayers = new Map<string, { canvas: HTMLCanvasElement; g: G; at: number }>()
  let now: [HTMLCanvasElement, G]
  let before: [HTMLCanvasElement, G]
  let lit: [HTMLCanvasElement, G]
  let shape: [HTMLCanvasElement, G]
  let edge: [HTMLCanvasElement, G]

  const n = (s: Scene): 0 | 1 => (s.night ? 1 : 0)
  const cached = <T>(map: Map<string, T>, key: string, make: () => T) => {
    let v = map.get(key)
    if (v === undefined) map.set(key, (v = make()))
    return v
  }
  const skyOf = (s: Scene) => cached(skies, `${s.season}${n(s)}`, () => paintSky(view, s.season, n(s), noise))
  const cloudOf = (i: number, s: Scene) =>
    cached(sprites, `cloud${i}${s.season}${n(s)}`, () => paintCloud(view, i, s.season, n(s)))
  const flowerOf = (type: FlowerType, r: number, c: string, tip: string, variant: number) =>
    cached(sprites, [type, r.toFixed(1), c, tip, variant].join(), () => {
      const [k, g] = makeCanvas(r * 2.9, r * 2.9)
      g.translate(k.width / 2, k.height / 2)
      drawFlower(g, type, r, c, tip, 1, variant)
      return k
    })

  /* 風。左から右へ、波になって渡る */
  const wind = (x: number, k: number) =>
    still
      ? Math.sin(x * 0.05) * 0.02
      : Math.sin(time * 1.05 - x * 0.013) * 0.05 +
        Math.sin(time * 2.1 - x * 0.04 + k * 6) * 0.022 +
        gust * (0.3 + 0.13 * Math.sin(time * 7 - x * 0.05 + k * 5))
  const pushAt = (x: number, y: number) => {
    const d = Math.hypot(x - pointer.x, y - pointer.y) / (46 * view.u)
    return d < 1 ? (1 - d) ** 2 * pointer.push : 0
  }
  /** 地面は、少しだけうねっている */
  const surface = (x: number) => view.ground + (Math.sin((x / view.w) * 7 + 1) * 1.6 + Math.sin((x / view.w) * 19) * 0.8) * view.u

  function build() {
    const { w, h, ground, u, portrait } = view
    skies.clear()
    sprites.clear()
    farLayers.clear()
    R = random(42)
    const count = Math.round(w / u / 5.4)
    field = Array.from({ length: count }, (_, i) => {
      const depth = R()
      const x = ((i + R()) / count) * 1.06 - 0.03
      const side = Math.abs(x - 0.5) * 2
      return {
        depth,
        x: x * w,
        h:
          (0.13 + 0.14 * R() * R() + 0.22 * side * side * R() + 0.05 * depth + (R() > 0.86 ? 0.11 * R() : 0)) *
          ground *
          (portrait ? 0.95 : 1.1),
        k: R(),
        lean: (R() - 0.5) * 0.3,
        pick: (R() * 6) | 0,
        r: (4 + depth * 5 + (depth > 0.5 && R() > 0.72 ? 3 + R() * 5 : 0)) * u,
        variant: (R() * 4) | 0,
        side: R() > 0.5 ? 1 : -1,
      }
    }).sort((a, b) => a.depth - b.depth)
    blades = [
      [0.24, 0.8],
      [0.19, 0.75],
      [0.125, 0.7],
      [0.05, 0.6],
    ].map(([tall, dense]) =>
      Array.from({ length: Math.round((w / u) * dense) }, () => ({
        x: R() * w * 1.06 - w * 0.03,
        h: ground * tall * (0.45 + R() * 0.75),
        k: R(),
        lean: (R() - 0.5) * 0.55,
      })),
    )
    const near = Math.max(5, (w / u / 85) | 0)
    blurred = Array.from({ length: near }, (_, i) => ({
      x: portrait ? (i % 2 ? w * (0.98 + R() * 0.04) : w * (R() * 0.04 - 0.03)) : w * (0.62 + ((i + R()) / near) * 0.42),
      y: ground * (portrait ? 0.84 + R() * 0.1 : 0.88 + R() * 0.1),
      r: (11 + R() * 9) * u,
      pick: (R() * 3) | 0,
      variant: (R() * 4) | 0,
    }))
    stars = Array.from({ length: ((w * ground) / 1300) | 0 }, () => ({
      x: (R() * w) | 0,
      y: (Math.pow(R(), 1.4) * ground * 0.78) | 0,
      phase: R() * TAU,
      b: 0.3 + R() * 0.7,
      big: R() > 0.92,
    }))
    stones = Array.from({ length: ((w * (h - ground)) / (260 * u * u)) | 0 }, () => ({
      x: R() * w,
      y: ground + (6 + R() * R() * 150) * u,
      r: (0.5 + R() * R() * 1.8) * u,
      light: R() > 0.45,
    }))
    noise = new Float32Array(w * h).map(() => R())
    turnDelay = new Float32Array(w * h)
    gatherDelay = new Float32Array(w * h)
    for (let y = 0, o = 0; y < h; y++)
      for (let x = 0; x < w; x++, o++) {
        turnDelay[o] = (x / w) * 2.1 + (1 - y / h) * 0.5 + noise[o] * 0.9
        gatherDelay[o] = (1 - y / h) * 1.5 + Math.abs(x / w - 0.5) * 0.7 + noise[o] * 1.1
      }
  }

  /* 1枚を描く */

  const veil = (g: G, from: number, color: string, a: number) => {
    const y = view.ground * from
    const q = g.createLinearGradient(0, y, 0, view.ground)
    q.addColorStop(0, alpha(color, 0))
    q.addColorStop(1, alpha(color, a))
    g.fillStyle = q
    g.fillRect(0, y, view.w, view.h - y)
  }
  const grass = (g: G, layer: number, width: number, color: string) => {
    g.beginPath()
    for (const b of blades[layer]) {
      const y = surface(b.x) + 1
      const a = b.lean + wind(b.x, b.k) * 2 + pushAt(b.x, y - b.h * 0.8) * 0.8
      g.moveTo(b.x, y)
      g.quadraticCurveTo(b.x + b.lean * b.h * 0.1, y - b.h * 0.6, b.x + a * b.h * 0.7, y - b.h)
    }
    g.lineCap = 'round'
    g.strokeStyle = color
    g.lineWidth = width * view.u
    g.stroke()
  }

  function fieldFlower(g: G, m: FieldFlower, s: Scene, far: boolean) {
    const { u } = view
    const t = PALETTE[s.season]
    const G4 = t.grass[n(s)]
    const l = LIGHT[s.season][n(s)]
    const [type, c0, tip0 = c0] = t.field[m.pick]
    // 遠くの花は、その場の光に染めてから空の色へかすませる
    const tone = (c: string) => (far ? blend(blend(multiply(c, l.top), l.air, l.airAlpha), t.sky[n(s)][3], 0.22) : c)
    const c = tone(c0)
    const green = far ? blend(G4[2], G4[0], 0.5) : blend(G4[2], G4[3], 0.12)
    const y = surface(m.x) + 1
    const bend = wind(m.x, m.k) * 1.5
    const q = stem(
      g,
      m.x,
      y,
      m.h,
      m.lean,
      bend,
      pushAt(m.x + (m.lean + bend) * m.h * 0.6, y - m.h * 0.8),
      (far ? 0.8 : 1.15) * u,
      green,
    )
    if (isFlower(type)) {
      if (!far) for (const e of [0.4, 0.58]) leaf(g, ...q.at(e), m.side * (e > 0.5 ? 1 : -1) > 0 ? -0.7 : -2.4, 9 * u, green)
      const sprite = flowerOf(type, m.r, c, tone(tip0), m.variant)
      g.save()
      g.translate(q.x, q.y)
      g.rotate(q.angle * 0.7)
      g.drawImage(sprite, -sprite.width / 2, -sprite.height / 2)
      g.restore()
      return
    }
    const parts = type === 'sprig' ? 9 : type === 'spike' ? 17 : 24
    const pale = blend(c, '#ffffff', 0.4)
    for (let j = 0; j < parts; j++) {
      const e = j / parts
      const [x, y] = q.at(type === 'sprig' ? 0.55 + e * 0.45 : 0.7 + e * 0.3)
      const side = j % 2 ? 1 : -1
      const size = u * (0.6 + m.k * 0.6)
      g.beginPath()
      if (type === 'sprig') {
        const o = side * (9 - e * 6) * size
        g.moveTo(x, y)
        g.lineTo(x + o, y - 5 * u)
        g.strokeStyle = green
        g.lineWidth = 0.6 * u
        g.stroke()
        g.fillStyle = j % 3 ? c : pale
        g.beginPath()
        g.arc(x + o, y - 5 * u, (1.1 + m.k * 0.9) * u, 0, TAU)
        g.fill()
      } else if (type === 'spike') {
        g.fillStyle = j % 2 ? c : pale
        g.arc(x + side * 2.6 * (1 - e * 0.6) * size, y, 1.9 * u * (1 - e * 0.45), 0, TAU)
        g.fill()
      } else {
        const w = (3 + 7 * Math.sin((e * 0.8 + 0.2) * Math.PI)) * u
        g.moveTo(x, y)
        g.quadraticCurveTo(x + m.side * w * 0.55, y - 3 * u, x + m.side * w * (1 + q.angle), y + 1 + w * 0.32)
        g.strokeStyle = alpha(j % 2 ? c : pale, 0.62)
        g.lineWidth = 0.75 * u
        g.stroke()
      }
    }
  }

  const scaleOf = () => (view.portrait ? 0.86 : 1)
  const heightOf = (p: Plant) => p.slot.height * view.ground * (view.portrait ? 1 : 1.25)
  function ownPlant(g: G, p: Plant, s: Scene) {
    const { u, w } = view
    const G4 = PALETTE[s.season].grass[n(s)]
    const x = p.slot.x * w
    const radius = p.kind.radius * u * scaleOf()
    const variant = Math.round(p.slot.x * 10)
    const bend = wind(x, p.slot.x * 3) * 1.5
    // 芽は草に埋もれやすいので、若葉の明るい色にする
    const young = clamp(2 - p.growth) * 0.75
    p.tip = drawPlant(g, {
      x,
      y: surface(x) + 1,
      height: heightOf(p),
      radius,
      growth: p.growth,
      kind: p.kind,
      unit: u,
      lean: p.slot.lean * 2,
      bend,
      push: pushAt(x, surface(x) - heightOf(p) * plantHeight(p.growth) * 0.8),
      nod: p.nod,
      variant,
      leaf: blend(blend('#3f8263', G4[3], 0.3), '#a9d98a', young),
      leafLight: blend(blend('#86b97c', G4[1], 0.3), '#e2f7b0', young),
      bloom: p.growth >= 3 ? flowerOf(p.kind.type, radius, p.kind.color, p.kind.tip, variant) : undefined,
    })
  }

  /** 植物の層をその場の光で塗り直して重ねる。上は空の光、根元は草の影、縁は月や太陽の光 */
  function shine(g: G, s: Scene, depth = 1) {
    const { w, h, ground, u, portrait } = view
    const l = LIGHT[s.season][n(s)]
    const sky = PALETTE[s.season].sky[n(s)]
    const [L, M, E] = [lit, shape, edge]
    const [lx, ly] = s.night ? moonAt(view) : [w * 0.36, ground * 0.7]
    M[1].globalCompositeOperation = 'copy'
    M[1].drawImage(L[0], 0, 0)

    E[1].globalCompositeOperation = 'copy'
    E[1].drawImage(L[0], 0, 0)
    E[1].globalCompositeOperation = 'destination-out'
    const o = Math.max(1, Math.round(1.5 * u))
    for (const [a, b, d] of [
      [0, lx, -1],
      [lx, w, 1],
    ]) {
      E[1].save()
      E[1].beginPath()
      E[1].rect(a, 0, b - a, h)
      E[1].clip()
      E[1].drawImage(M[0], d * o, s.night ? o : (o * 0.6) | 0)
      E[1].restore()
    }
    E[1].globalCompositeOperation = 'source-in'
    const r = E[1].createRadialGradient(lx, ly, 0, lx, ly, Math.max(w, h) * 0.62)
    r.addColorStop(0, alpha(l.rim, 1))
    r.addColorStop(0.45, alpha(l.rim, 0.6))
    r.addColorStop(1, alpha(l.rim, 0.12))
    E[1].fillStyle = r
    E[1].fillRect(0, 0, w, h)

    const c = L[1]
    const wash = (mode: GlobalCompositeOperation, fill: string | CanvasGradient) => {
      c.globalCompositeOperation = mode
      c.fillStyle = fill
      c.fillRect(0, 0, w, h)
    }
    const down = c.createLinearGradient(0, ground * 0.52, 0, ground)
    down.addColorStop(0, l.top)
    down.addColorStop(0.5, blend(l.top, l.base, s.night ? 0.28 : 0.16))
    down.addColorStop(1, blend(l.top, l.base, depth))
    wash('multiply', down)
    wash('source-over', alpha(l.air, l.airAlpha))
    const lamp = c.createRadialGradient(lx, ly, 0, lx, ly, Math.max(w, h) * 0.5)
    lamp.addColorStop(0, alpha(l.rim, s.night ? 0.5 : 0.4))
    lamp.addColorStop(1, alpha(l.rim, 0))
    wash('soft-light', lamp)
    // 地平線の明かりが、花びらを透けてくる
    const through = c.createRadialGradient(
      w * 0.36,
      ground * 0.8,
      0,
      w * 0.36,
      ground * 0.8,
      Math.max(w * 0.6, ground * (portrait ? 0.55 : 0.5)),
    )
    const horizon = blend(sky[3], sky[2], 0.35)
    through.addColorStop(0, alpha(horizon, s.night ? 0.24 : 0.1))
    through.addColorStop(1, alpha(horizon, s.night ? 0.06 : 0))
    wash('screen', through)
    c.globalAlpha = l.rimAlpha
    c.drawImage(E[0], 0, 0)
    c.globalAlpha = 1
    c.globalCompositeOperation = 'destination-in'
    c.drawImage(M[0], 0, 0)
    c.globalCompositeOperation = 'source-over'
    g.drawImage(L[0], 0, 0)
  }

  function far(g: G, s: Scene) {
    const t = PALETTE[s.season]
    const G4 = t.grass[n(s)]
    g.globalAlpha = 1
    g.drawImage(skyOf(s).canvas, 0, 0)
    if (s.night)
      for (const q of stars) {
        const v = clamp(q.b * (0.55 + 0.45 * Math.sin(time * 1.7 + q.phase)) * (1 - (q.y / view.ground) * 0.8))
        g.fillStyle = `rgba(255,250,232,${v})`
        g.fillRect(q.x, q.y, 1, 1)
        if (!q.big) continue
        g.fillStyle = `rgba(255,250,232,${v * 0.35})`
        g.fillRect(q.x - 1, q.y, 3, 1)
        g.fillRect(q.x, q.y - 1, 1, 3)
      }
    g.globalAlpha = s.night ? 0.5 : 0.92
    CLOUDS.forEach(([x, y, speed], i) => {
      const c = cloudOf(i, s)
      const span = view.w + c.width * 1.4
      g.drawImage(
        c,
        (((((x * view.w + time * speed * 2.2 * view.u) % span) + span) % span) - c.width * 0.7) | 0,
        (view.ground * y - c.height * 0.6) | 0,
      )
    })
    g.globalAlpha = 1
    veil(g, 0.76, G4[0], 0.75)
    grass(g, 0, 1, blend(G4[0], t.sky[n(s)][3], 0.35))
    veil(g, 0.86, G4[1], 0.6)
    field.slice(0, field.length >> 1).forEach((m) => fieldFlower(g, m, s, true))
  }

  function soil(g: G, s: Scene) {
    const { w, h, ground, u } = view
    const t = PALETTE[s.season]
    const [top, deep] = t.soil[n(s)]
    const line = () => {
      g.beginPath()
      g.moveTo(0, surface(0))
      for (let x = 2; x <= w + 2; x += 2) g.lineTo(x, surface(x))
    }
    line()
    g.lineTo(w, h)
    g.lineTo(0, h)
    const q = g.createLinearGradient(0, ground, 0, Math.min(h, ground + 110 * u))
    q.addColorStop(0, top)
    q.addColorStop(1, deep)
    g.fillStyle = q
    g.fill()
    for (const p of stones) {
      g.fillStyle = p.light ? alpha(blend(top, '#ffffff', 0.35), 0.34) : alpha(deep, 0.6)
      g.fillRect(p.x | 0, p.y | 0, Math.max(1, p.r * 1.6), Math.max(1, p.r))
    }
    // 芽が出たら、根も伸びる
    g.lineCap = 'round'
    g.strokeStyle = alpha(blend(top, '#fff0d0', 0.5), 0.55)
    for (const p of plants) {
      const k = clamp(p.growth / 2)
      if (k < 0.1) continue
      const x = p.slot.x * w
      const y = surface(x)
      g.lineWidth = 0.9 * u
      g.beginPath()
      for (const [dx, dy] of [
        [0, 17],
        [-9, 11],
        [8, 12],
      ]) {
        g.moveTo(x, y)
        g.quadraticCurveTo(x + dx * 0.2 * u * k, y + dy * 0.7 * u * k, x + dx * u * k, y + dy * u * k)
      }
      g.stroke()
    }
    // 地表。冬は雪が積もる
    line()
    g.strokeStyle = s.season === 3 ? t.grass[n(s)][0] : blend(t.grass[n(s)][2], top, 0.35)
    g.lineWidth = (s.season === 3 ? 5 : 2.2) * u
    g.stroke()
  }

  /** 土の中で、うっすら光って待つタネ */
  function seeds(g: G) {
    const { u, w } = view
    for (const p of plants) {
      const a = clamp(1 - p.growth / 0.9)
      if (a <= 0) continue
      const x = p.slot.x * w
      const y = surface(x)
      const pulse = still ? 1 : 0.85 + 0.15 * Math.sin(time * 1.3 + p.slot.x * 9)
      drawSeed(g, x, y + 14 * u, u * (1 + 0.12 * Math.sin(p.nod * 9) * p.nod), a * pulse)
      for (let k = 0; k < 4 && !still; k++) {
        const t = (time * 0.14 + k / 4 + p.slot.x) % 1
        g.fillStyle = alpha('#fff4c8', a * Math.sin(t * Math.PI) * 0.9)
        g.fillRect((x + Math.sin(time * 0.9 + k * 2.1) * (2 + t * 6) * u) | 0, (y - t * 26 * u) | 0, 1, 1)
      }
    }
  }

  function draw(g: G, s: Scene) {
    const { w, h, u } = view
    const t = PALETTE[s.season]
    const G4 = t.grass[n(s)]
    const l = LIGHT[s.season][n(s)]
    // 遠くは動きが小さいので、3コマに1度だけ描き直す
    const f = cached(farLayers, `${s.season}${n(s)}`, () => {
      const [c, q] = makeCanvas(w, h)
      return { canvas: c, g: q, at: -9 }
    })
    if (tick - f.at >= 3) {
      far(f.g, s)
      f.at = tick
    }
    g.globalAlpha = 1
    g.drawImage(f.canvas, 0, 0)
    grass(g, 1, 1.2, G4[1])
    veil(g, 0.92, G4[2], 0.6)
    if (s.night)
      for (const p of plants) {
        const a = 0.1 * clamp(p.growth - 2)
        if (a > 0) glow(g, ...p.tip, p.kind.radius * u * 1.8, blend(p.kind.color, l.top, 0.5), a, 0.5)
      }

    lit[1].clearRect(0, 0, w, h)
    lit[1].lineCap = 'round'
    field.slice(field.length >> 1).forEach((m) => fieldFlower(lit[1], m, s, false))
    // 芽は小さいので、手前の草に隠れないよう最後に描く
    const [small, tall] = [plants.filter((p) => p.growth < 1.5), plants.filter((p) => p.growth >= 1.5)]
    tall.forEach((p) => ownPlant(lit[1], p, s))
    shine(g, s)
    veil(g, 0.88, G4[2], 0.35)
    grass(g, 2, 1.5, G4[2])
    if (small.some((p) => p.growth > 0)) {
      lit[1].clearRect(0, 0, w, h)
      small.forEach((p) => ownPlant(lit[1], p, s))
      for (const p of small) glow(g, p.tip[0], p.tip[1], 26 * u, '#fff3c0', 0.5 * clamp(p.growth), 0.4)
      shine(g, s, 0.45)
    }
    small.forEach((p) => p.growth <= 0 && (p.tip = [p.slot.x * w, view.ground + 14 * u]))

    g.globalAlpha = 0.8
    for (const b of blurred) {
      const [type, c, tip = c] = t.field[[0, 2, s.season === 2 ? 0 : 1][b.pick]]
      if (!isFlower(type)) continue
      const tone = (v: string) => blend(multiply(v, l.top), l.air, l.airAlpha)
      const sprite = cached(sprites, ['blur', type, c, b.r | 0, b.variant, n(s)].join(), () => {
        const sharp = flowerOf(type, b.r, tone(c), tone(tip), b.variant)
        const [tiny, q] = makeCanvas(sharp.width / (6 * u), sharp.height / (6 * u))
        q.imageSmoothingQuality = 'high'
        q.drawImage(sharp, 0, 0, tiny.width, tiny.height)
        const [soft, o] = makeCanvas(sharp.width * 1.15, sharp.height * 1.15)
        o.imageSmoothingQuality = 'high'
        o.drawImage(tiny, 0, 0, soft.width, soft.height)
        return soft
      })
      g.drawImage(sprite, b.x - sprite.width / 2 + wind(b.x, 0.5) * 30 * u, b.y - sprite.height / 2)
    }
    g.globalAlpha = 1
    soil(g, s)
    grass(g, 3, 1.7, blend(G4[2], G4[3], 0.5))
    seeds(g)
  }

  /* 舞うもの */

  let motes: { x: number; y: number; r: number; v: number; phase: number }[] = []
  let falls: { x: number; y: number; k: number; phase: number; color: string; season: Season }[] = []
  let flies: { x: number; y: number; color: string }[] = []
  let sparks: { x: number; y: number; vx: number; vy: number; g: number; t: number; color: string; r: number }[] = []
  let words: { x: number; y: number; t: number; delay: number; dx: number; dy: number; id: string }[] = []
  const pick = <T>(a: T[]) => a[(R() * a.length) | 0]

  function scatter() {
    const { w, ground } = view
    motes = Array.from({ length: ((w * ground) / 1000) | 0 }, () => ({
      x: w * R(),
      y: ground * (0.35 + R() * 0.6),
      r: R() < 0.05 ? 2 + R() * 1.6 : R() < 0.4 ? 1.25 : 0.7,
      v: 0.4 + R(),
      phase: R() * TAU,
    }))
    falls = Array.from({ length: 90 }, () => ({ x: 0, y: Infinity, k: 0, phase: 0, color: '#ffffff', season: 0 }))
    flies = ['#ffffff', '#ffd45e', '#9cc4ff'].map((color, i) => ({ x: w * (0.3 + i * 0.2), y: ground * 0.7, color }))
    sparks = []
    words = []
  }
  function burst(x: number, y: number, count: number, speed: number, colors: string[], gravity: number) {
    if (still) return
    for (let i = 0; i < count; i++) {
      const a = R() * TAU
      const k = 0.2 + R()
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * speed * k * view.u,
        vy: (Math.sin(a) * speed * k - speed * 0.3) * view.u,
        g: gravity * view.u,
        t: 0.8 + R() * 1.6,
        color: pick(colors),
        r: R() < 0.35 ? 2 : 1,
      })
    }
  }

  function drift(g: G, dt: number) {
    const { w, ground, u } = view
    const { season, night, bugs } = scene
    const tint = blend(LIGHT[season][n(scene)].top, '#ffffff', night ? 0.3 : 0.5)
    const disc = (x: number, y: number, r: number, color: string) => {
      g.fillStyle = color
      g.beginPath()
      g.arc(x, y, r, 0, TAU)
      g.fill()
    }
    for (const m of motes) {
      m.x += (Math.sin(time * 0.5 + m.phase) * 4 + 3 + gust * 150) * m.v * dt * u
      m.y -= (5 + 3 * Math.sin(time * 0.7 + m.phase)) * m.v * dt * u * (1 - gust * 0.3)
      if (m.x > w + 5) m.x = -4
      if (m.y < ground * 0.25) m.y = ground * (0.6 + R() * 0.38)
      const a = clamp(0.55 + 0.45 * Math.sin(time * 1.4 + m.phase * 3)) * clamp((m.y / ground - 0.25) * 4)
      const firefly = bugs && night && season === 1 && m.r > 1
      const color = firefly ? '#ecff8c' : night ? '#fff6d6' : '#fffffa'
      disc(m.x, m.y, m.r * u, alpha(color, a * (m.r > 2 ? 0.7 : 0.95)))
      if (m.r > 2 || firefly) disc(m.x, m.y, m.r * u * 2.6, alpha(color, a * 0.18))
    }
    falls.forEach((f, i) => {
      if (f.y > ground || f.x > w + 40 * u) {
        if (i >= FALLING[season].count || R() > 0.03) return
        Object.assign(f, {
          x: R() * w * 1.2 - w * 0.3,
          y: -6,
          k: R(),
          phase: R() * TAU,
          color: multiply(pick(FALLING[season].colors), tint),
          season,
        })
      }
      f.y += (f.season === 3 ? 20 : 15) * (0.5 + f.k) * dt * u * (1 - gust * 0.6)
      f.x += (9 + Math.sin(time * 1.1 + f.phase) * 13 + gust * 170) * (0.5 + f.k) * dt * u
      const r = (1.2 + f.k * 2) * u
      if (f.season === 3) return disc(f.x, f.y, r * 0.6, f.color)
      if (f.season === 1) {
        for (const [q, a] of [
          [3, 0.22],
          [1.9, 0.4],
          [0.9, 0.9],
        ])
          disc(f.x, f.y, q * u, `rgba(255,255,255,${a})`)
        return
      }
      g.save()
      g.translate(f.x, f.y)
      g.rotate(time * 1.3 * (f.k - 0.3) + f.phase)
      g.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(time * 2 + f.phase)))
      g.fillStyle = f.color
      g.beginPath()
      g.ellipse(0, 0, r * 1.35, r * 0.8, 0, 0, TAU)
      g.fill()
      g.restore()
    })

    const blooms = plants.filter((p) => p.growth >= 3)
    if (bugs && season < 3 && blooms.length)
      flies.forEach((b, i) => {
        const [x, y] = blooms[(Math.floor(time / 9 + i * 1.3) + i) % blooms.length].tip
        b.x += (x + Math.sin(time * 0.9 + i * 2) * 26 * u - b.x) * dt * 0.55 + gust * 70 * dt * u
        b.y += (y - 20 * u + Math.cos(time * 1.3 + i) * 14 * u - b.y) * dt * 0.6 + Math.sin(time * 9 + i) * 0.25 * u
        const flap = Math.abs(Math.sin(time * (8 + i) + i))
        const z = 5.2 * u
        g.save()
        g.translate(b.x, b.y)
        g.rotate(0.35 * Math.sin(time * 0.8 + i))
        g.fillStyle = multiply(b.color, tint)
        for (const q of [-1, 1]) {
          g.beginPath()
          g.ellipse(q * z * 0.55 * flap, -z * 0.3, z * 0.62 * flap + 0.3, z * 0.72, q * 0.5, 0, TAU)
          g.ellipse(q * z * 0.4 * flap, z * 0.42, z * 0.42 * flap + 0.3, z * 0.46, -q * 0.4, 0, TAU)
          g.fill()
        }
        g.fillStyle = night ? '#252442' : '#3a3040'
        g.fillRect(-0.5 * u, -z * 0.6, u, z * 1.2)
        g.restore()
      })

    sparks = sparks.filter((q) => (q.t -= dt) > 0)
    for (const q of sparks) {
      q.vx *= 1 - dt
      q.vy += (q.g - q.vy * 0.8) * dt
      q.x += q.vx * dt + gust * 60 * dt * u
      q.y += q.vy * dt
      g.globalAlpha = clamp(q.t * 1.6)
      g.fillStyle = q.color
      g.fillRect(q.x | 0, q.y | 0, q.r, q.r)
    }
    g.globalAlpha = 1

    // 書いた言葉の粒が、その植物へ飛んでいく
    words = words.filter((q) => (q.t += dt) < q.delay + 1.7)
    for (const q of words) {
      const e = clamp((q.t - q.delay) / 1.7)
      const [tx, ty] = plants.find((p) => p.id === q.id)?.tip ?? [w / 2, ground]
      const s = smooth(e)
      const arc = Math.sin(e * Math.PI)
      g.fillStyle = e === 0 ? (night ? '#f6f0df' : '#1f2c47') : q.dx > 0 ? (night ? '#ffe08a' : '#fff3b0') : '#ffffff'
      const r = e > 0 && q.dx > 12 ? 2 : 1
      g.fillRect((lerp(q.x, tx, s) + arc * q.dx) | 0, (lerp(q.y, ty, s) - arc * q.dy) | 0, r, r)
    }
  }

  /* 粒の動き */

  /** 空の中へ、粒が集まって景色になる */
  function gather(to: Uint32Array, from: Uint32Array) {
    const { w, h } = view
    const sky = skyOf(scene).pixels
    const fade = smooth(clamp(gathered / 2.2))
    const [r0, g0, b0] = rgb(scene.night ? '#0c1230' : '#f4f1e4')
    for (let i = 0; i < to.length; i++) {
      const c = sky[i]
      to[i] =
        (0xff000000 |
          (lerp(b0, (c >> 16) & 255, fade) << 16) |
          (lerp(g0, (c >> 8) & 255, fade) << 8) |
          lerp(r0, c & 255, fade)) >>>
        0
    }
    // 土は最初から見せる。上に載る文字とボタンを、演出のあいだも読めるようにする
    const above = (view.ground + 6 * view.u) * w
    const reach = Math.max(w, h) * 0.75
    for (let i = 0; i < to.length; i++) {
      const c = from[i]
      if (i > above) {
        to[i] = c
        continue
      }
      const k = sky[i]
      if (
        Math.abs((c & 255) - (k & 255)) +
          Math.abs(((c >> 8) & 255) - ((k >> 8) & 255)) +
          Math.abs(((c >> 16) & 255) - ((k >> 16) & 255)) <
        14
      )
        continue
      const r = noise[i]
      const e = clamp((gathered - gatherDelay[i]) / 2.2)
      if (e <= 0 && r > 0.16) continue
      const q = 1 - e * e * e * (e * (e * 6 - 15) + 10)
      if (q < 0.004) {
        to[i] = c
        continue
      }
      const x = i % w
      const y = (i / w) | 0
      const a = r * 61 + q * 2.2 + gathered * 0.08
      const d = (0.15 + ((r * 977) % 1) * 0.7) * reach
      const X = (x + (w / 2 + Math.cos(a) * d - x) * q) | 0
      const Y = (y + (h * 0.48 + Math.sin(a) * d * 0.6 - y) * q) | 0
      if (X >= 0 && Y >= 0 && X < w && Y < h) to[Y * w + X] = c
    }
  }
  /** 左から右へ、1粒ずつ次の季節に入れ替わる */
  function turn(to: Uint32Array, from: Uint32Array, next: Uint32Array) {
    const { w, u } = view
    for (let i = 0; i < to.length; i++) to[i] = turned > turnDelay[i] + 0.55 ? next[i] : from[i]
    for (let i = 0; i < to.length; i++) {
      const t = (turned - turnDelay[i]) / 1.1
      if (t <= 0 || t >= 1 || noise[i] < 0.62) continue
      const y = (i / w) | 0
      const lift = Math.sin(t * Math.PI)
      const X = ((i % w) + lift * (8 + noise[i] * 30) * u) | 0
      const Y = (y - lift * ((noise[i] * 997) % 1) * 26 * u) | 0
      if (X < w && Y >= 0) to[Y * w + X] = t < 0.5 ? from[i] : next[i]
    }
  }

  function step(dt: number) {
    tick++
    time += dt
    turned += dt
    gathered += dt
    gust *= Math.exp(-dt * 0.75)
    pointer.push *= Math.exp(-dt * 3.2)
    for (const p of plants) {
      p.nod = Math.max(0, p.nod - dt * 0.7)
      if (p.since === null || time < p.waitUntil) continue
      if (p.since === 0) burst(...p.tip, 50, 40, ['#fff0b0', '#ffffff'], -6)
      p.since += dt
      const e = clamp(p.since / GROW_SECONDS)
      p.growth = lerp(p.from, p.target, 1 - (1 - e) ** 3)
      if (e < 1) continue
      p.since = null
      if (p.target === 3) burst(...p.tip, 60, 52, [p.kind.color, p.kind.tip, '#ffffff', '#fff0b0'], 12)
    }
    render()
    if (gathered > 3) drift(out, dt)
  }
  function render() {
    const { w, h } = view
    draw(now[1], scene)
    const read = (g: G) => new Uint32Array(g.getImageData(0, 0, w, h).data.buffer)
    if (gathered < GATHER_SECONDS) {
      gather(new Uint32Array(image.data.buffer), read(now[1]))
      out.putImageData(image, 0, 0)
    } else if (turned < TURN_SECONDS) {
      draw(before[1], previous)
      turn(new Uint32Array(image.data.buffer), read(before[1]), read(now[1]))
      out.putImageData(image, 0, 0)
    } else out.drawImage(now[0], 0, 0)
  }
  /** 動かないときに、いまの状態で1枚だけ描く */
  function settle() {
    if (!view.w) return
    gathered = turned = Infinity
    for (const p of plants) {
      p.growth = p.target
      p.since = null
    }
    tick += 3
    render()
  }

  let request = 0
  let last = 0
  let gap = 30
  let cost = 8
  const moving = () => !still && (open || turned < TURN_SECONDS)
  function loop(at: number) {
    request = 0
    if (!moving()) return settle()
    request = requestAnimationFrame(loop)
    if (at - last < gap) return
    const dt = Math.min(0.06, (at - last) / 1000)
    last = at
    const began = performance.now()
    step(dt)
    // 遅い端末では、コマ数を減らして操作を重くしない
    cost = lerp(cost, Math.min(60, performance.now() - began), 0.1)
    gap = Math.max(30, cost * 1.35)
  }
  const wake = () => {
    if (!view.w) return
    if (!moving()) settle()
    else if (!request) request = requestAnimationFrame(loop)
  }

  const toCanvas = (x: number, y: number): [number, number] => {
    const b = canvas.getBoundingClientRect()
    return [((x - b.left) / b.width) * view.w, ((y - b.top) / b.height) * view.h]
  }

  return {
    /** groundHeight は、画面の下から地面までの高さ（px） */
    resize(groundHeight: number) {
      const b = canvas.getBoundingClientRect()
      if (!b.width || !b.height) return
      const dpr = Math.min(devicePixelRatio || 1, 3)
      const portrait = b.width < b.height
      const dot = Math.max(1, Math.round((portrait ? 1.5 : 2) * dpr)) / dpr
      const w = Math.ceil(b.width / dot)
      const h = Math.ceil(b.height / dot)
      const ground = Math.round(h - groundHeight / dot)
      if (size === [w, h, ground].join()) return
      size = [w, h, ground].join()
      canvas.width = w
      canvas.height = h
      view = { w, h, ground, portrait, u: clamp(Math.min(w / (portrait ? 250 : 560), h / (portrait ? 520 : 380)), 0.6, 2) }
      image = out.createImageData(w, h)
      now = makeCanvas(w, h, true)
      before = makeCanvas(w, h, true)
      lit = makeCanvas(w, h)
      shape = makeCanvas(w, h)
      edge = makeCanvas(w, h)
      build()
      scatter()
      turned = Infinity
      wake()
    },
    setScene(next: Scene) {
      const changed = next.season !== scene.season || next.night !== scene.night
      if (changed && started) {
        previous = scene
        turned = 0
        gust = Math.max(gust, 0.45)
      }
      scene = next
      started = true
      wake()
    },
    /** 新しい順に受け取る。段階が上がった植物は、その場で育つ */
    setPlants(list: PlantInput[], animate: boolean) {
      const slots = view.portrait ? 9 : SLOTS.length
      const known = new Map(plants.map((p) => [p.id, p]))
      plants = list
        .map((p, i) => ({ ...p, order: list.length - 1 - i }))
        .slice(0, slots)
        .map(({ id, stage, order }) => {
          const target = GROWTH[stage]
          const old = known.get(id)
          const place = SLOTS[order % slots]
          if (!old || !animate)
            return {
              id,
              kind: kindOf(id),
              slot: place,
              target,
              growth: animate ? 0 : target,
              from: 0,
              since: animate && target ? 0 : null,
              waitUntil: waits.get(id) ?? 0,
              nod: 0,
              tip: [place.x * view.w, view.ground],
            }
          if (old.target !== target) Object.assign(old, { target, from: old.growth, since: 0 })
          return Object.assign(old, { slot: place })
        })
      // 奥（背の高いもの）から描いて、手前を重ねる
      plants.sort((a, b) => b.slot.height - a.slot.height)
      wake()
    },
    setOpen(value: boolean) {
      if (value && !open && !opened) {
        opened = true
        if (!still) gathered = 0
      }
      open = value
      wake()
    },
    /** 入力欄の文字を粒に変えて、植物へ飛ばす */
    fly(field: HTMLTextAreaElement, text: string, id: string) {
      if (still || !view.w) return
      const box = field.getBoundingClientRect()
      const style = getComputedStyle(field)
      const [x0, y0] = toCanvas(box.left + parseFloat(style.paddingLeft), box.top)
      const z = view.w / canvas.getBoundingClientRect().width
      const line = parseFloat(style.lineHeight) * z
      const width = field.clientWidth * z - 8 * z
      const [c, g] = makeCanvas(view.w, Math.max(1, box.height * z), true)
      g.font = `${style.fontWeight} ${parseFloat(style.fontSize) * z}px ${style.fontFamily}`
      g.textBaseline = 'middle'
      let row = ''
      let rows = 0
      const put = () => {
        g.fillText(row, x0, (rows++ + 0.5) * line)
        row = ''
      }
      for (const ch of text) {
        if (ch === '\n' || g.measureText(row + ch).width > width) put()
        if (ch !== '\n') row += ch
      }
      put()
      const data = g.getImageData(0, 0, c.width, c.height).data
      const dots: [number, number][] = []
      for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 70) dots.push([(i / 4) % c.width, ((i / 4 / c.width) | 0) + y0])
      // 長い文章でも、粒の数は増やしすぎない
      const each = Math.min(2, 4000 / Math.max(1, dots.length))
      for (const [x, y] of dots)
        for (let k = 0; k < each; k++) {
          if (R() > each - k) continue
          words.push({
            x,
            y,
            t: 0,
            delay: 0.25 + ((x - x0) / width) * 1.1 + R() * 0.5,
            dx: (R() - 0.5) * 90 * view.u,
            dy: (R() - 0.2) * 46 * view.u,
            id,
          })
        }
      const at = time + 2.1
      waits.set(id, at)
      const p = plants.find((q) => q.id === id)
      if (p) {
        p.waitUntil = at
        if (p.since !== null) Object.assign(p, { since: 0, growth: p.from })
      }
    },
    point(x: number, y: number) {
      if (still || !view.w) return
      ;[pointer.x, pointer.y] = toCanvas(x, y)
      pointer.push = clamp(pointer.push + ((pointer.x - pointer.last) * 0.035) / view.u, -1.1, 1.1)
      pointer.last = pointer.x
    },
    /** 自分の植物に触れると揺れ、それ以外の場所では風が吹く */
    tap(cx: number, cy: number) {
      if (still || !view.w) return
      const [x, y] = toCanvas(cx, cy)
      const p = plants.find((q) => Math.hypot(x - q.tip[0], y - q.tip[1]) < Math.max(20, q.kind.radius) * view.u)
      if (p) {
        p.nod = 1
        burst(...p.tip, 40, 42, [p.kind.color, p.kind.tip, '#ffffff'], 16)
      } else gust = 1
    },
    destroy: () => cancelAnimationFrame(request),
  }
}
export type MeadowEngine = ReturnType<typeof createMeadow>
