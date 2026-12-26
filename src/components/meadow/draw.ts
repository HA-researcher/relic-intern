import type { FlowerType, Kind } from './palette'

export type G = CanvasRenderingContext2D
export const TAU = Math.PI * 2

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (t: number) => t * t * (3 - 2 * t)

export const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
export const blend = (a: string, b: string, t: number) => {
  const q = rgb(b)
  return toHex(rgb(a).map((v, i) => lerp(v, q[i], t)))
}
export const multiply = (a: string, b: string) => {
  const q = rgb(b)
  return toHex(rgb(a).map((v, i) => (v * q[i]) / 255))
}
export const alpha = (hex: string, a: number) => `rgba(${rgb(hex).join()},${a})`

export function makeCanvas(w: number, h: number, read = false): [HTMLCanvasElement, G] {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil(w))
  c.height = Math.max(1, Math.ceil(h))
  return [c, c.getContext('2d', { willReadFrequently: read })!]
}

/** 種を決めた乱数。同じ画面サイズなら、いつも同じ花畑になる */
export function random(seed: number) {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 中心から外へ消えていく光 */
export function glow(g: G, x: number, y: number, r: number, color: string, a: number, mid = 0.4) {
  const q = g.createRadialGradient(x, y, 0, x, y, r)
  q.addColorStop(0, alpha(color, a))
  q.addColorStop(0.4, alpha(color, a * mid))
  q.addColorStop(1, alpha(color, 0))
  g.fillStyle = q
  g.fillRect(x - r, y - r, r * 2, r * 2)
}

/* 花。(0,0) が中心、open は開き具合 */

function petal(g: G, L: number, w: number, c1: string, c2: string, notch = 0, root = blend(c1, '#8a2a3a', 0.32)) {
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(-w * 0.55, -L * 0.25, -w * 1.15, -L * 0.86, -w * 0.34, -L * 0.98)
  if (notch) {
    g.quadraticCurveTo(-w * 0.1, -L * 1.05, 0, -L * (1 - notch))
    g.quadraticCurveTo(w * 0.14, -L * 1.06, w * 0.36, -L * 0.97)
  } else {
    g.quadraticCurveTo(0, -L * 1.05, w * 0.02, -L * 0.99)
    g.quadraticCurveTo(w * 0.2, -L * 1.04, w * 0.36, -L * 0.96)
  }
  g.bezierCurveTo(w * 1.15, -L * 0.82, w * 0.55, -L * 0.25, 0, 0)
  const f = g.createLinearGradient(0, 0, 0, -L)
  f.addColorStop(0, root)
  f.addColorStop(0.32, c1)
  f.addColorStop(0.8, c2)
  f.addColorStop(1, blend(c2, '#ffffff', 0.55))
  g.fillStyle = f
  g.fill()
  g.lineWidth = Math.max(0.5, L * 0.022)
  g.strokeStyle = alpha(blend(c1, '#7a2440', 0.4), 0.3)
  g.stroke()
  g.beginPath()
  for (const k of [-0.32, 0, 0.32]) {
    g.moveTo(k * w * 0.25, -L * 0.2)
    g.quadraticCurveTo(k * w * 0.9, -L * 0.5, k * w * 1.1, -L * 0.82)
  }
  g.strokeStyle = alpha(blend(c1, '#8a2a3a', 0.25), 0.26)
  g.stroke()
}

interface Ring {
  n: number
  length: number
  width: number
  colors: [string, string]
  open: number
  notch?: number
  turn?: number
  root?: string
}
function ring(g: G, { n, length, width, colors: [c1, c2], open, notch = 0, turn = 0, root }: Ring) {
  // 隣どうしを続けて描かず、重なりを自然に見せる
  const step = n % 2 ? 2 : n % 3 ? 3 : 5
  for (let i = 0; i < n; i++) {
    g.save()
    g.rotate((((i * step) % n) / n) * TAU * lerp(0.12, 1, open) + turn)
    const j = 1 + 0.07 * Math.sin(i * 5 + turn)
    petal(g, length * j * lerp(0.55, 1, open), width * lerp(0.4, 1, open), i % 2 ? c1 : blend(c1, c2, 0.22), c2, notch, root)
    g.restore()
  }
}

function dots(g: G, n: number, r: number, colors: string[], size: number) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4
    const k = Math.sqrt((i + 0.5) / n) * r
    g.fillStyle = colors[i % colors.length]
    g.beginPath()
    g.arc(Math.cos(a) * k, Math.sin(a) * k, size, 0, TAU)
    g.fill()
  }
}

type DrawFlower = (g: G, r: number, c: string, tip: string, open: number) => void
const FLOWERS: Record<FlowerType, DrawFlower> = {
  poppy(g, r, c, tip, open) {
    ring(g, { n: 3, length: r, width: r * 0.95, colors: [blend(c, '#e0563c', 0.18), tip], open, turn: 0.5 })
    ring(g, { n: 3, length: r * 0.92, width: r * 0.9, colors: [c, tip], open, turn: -0.55 })
    if (open < 0.4) return
    dots(g, 26, r * 0.27, ['#f9c94a', '#e8922e', '#fff0b0'], r * 0.045)
    dots(g, 5, r * 0.09, ['#8a6a30'], r * 0.06)
  },
  rose(g, r, c, tip, open) {
    ring(g, { n: 5, length: r, width: r * 0.92, colors: [c, blend(c, '#ffffff', 0.5)], open, turn: 0.2, root: tip })
    if (open < 0.4) return
    dots(g, 24, r * 0.28, ['#ffe89a', '#e8c04a', '#ffffff'], r * 0.05)
    dots(g, 4, r * 0.1, ['#8cb070'], r * 0.07)
  },
  cosmos(g, r, c, tip, open) {
    ring(g, { n: 8, length: r, width: r * 0.46, colors: [c, tip], open, notch: 0.07, turn: 0.1 })
    if (open > 0.4) dots(g, 20, r * 0.19, ['#f8c23a', '#d98a24', '#ffe58a'], r * 0.05)
  },
  daisy(g, r, c, tip, open) {
    ring(g, {
      n: 15,
      length: r,
      width: r * 0.2,
      colors: [blend(c, '#b8c8d8', 0.28), c],
      open,
      turn: 0.1,
      root: blend(c, '#a8b8a0', 0.4),
    })
    dots(g, 26, r * 0.27, [tip, blend(tip, '#a8641c', 0.4), blend(tip, '#ffffff', 0.4)], r * 0.055)
  },
  nemo(g, r, c, tip, open) {
    ring(g, { n: 5, length: r, width: r * 0.86, colors: [blend(tip, '#ffffff', 0.6), c], open, turn: 0.3, root: '#ffffff' })
    if (open < 0.4) return
    dots(g, 5, r * 0.2, ['#3a3f7a'], r * 0.05)
    dots(g, 3, r * 0.06, ['#ffffff'], r * 0.06)
  },
  sun(g, r, c, tip, open) {
    ring(g, { n: 18, length: r, width: r * 0.24, colors: [blend(c, '#e8801c', 0.3), tip], open })
    ring(g, { n: 16, length: r * 0.84, width: r * 0.22, colors: [c, tip], open, turn: 0.18 })
    dots(g, 70, r * 0.42, ['#6b3f1e', '#8a5626', '#4a2a18', '#b87a30'], r * 0.045)
  },
  butter(g, r, c, tip, open) {
    for (const [a, w, row] of [
      [-0.62, 0.8, 0],
      [0.62, 0.8, 0],
      [-0.3, 0.9, 1],
      [0.32, 0.9, 1],
      [0, 0.95, 2],
    ]) {
      g.save()
      g.rotate(a * lerp(0.4, 1.15, open))
      petal(
        g,
        r * 1.15,
        r * w * 0.72,
        row ? c : blend(c, '#c87414', 0.3),
        row === 2 ? tip : blend(c, tip, 0.5),
        0,
        blend(c, '#a8641c', 0.35),
      )
      g.restore()
    }
  },
  snowd(g, r, c, _tip, open) {
    g.save()
    g.rotate(Math.PI)
    for (const a of [-0.5, 0.5, 0]) {
      g.save()
      g.rotate(a * lerp(0.3, 1, open))
      petal(g, r * 1.25, r * 0.42, blend(c, '#b8cce0', 0.35), c, 0, '#a8c8a0')
      g.restore()
    }
    g.restore()
    g.fillStyle = '#86b088'
    g.beginPath()
    g.arc(0, 0, r * 0.17, 0, TAU)
    g.fill()
  },
}

/** 横から見る花は傾けない */
const isSide = (type: FlowerType) => type === 'butter' || type === 'snowd'

/** 花を、少し斜めから見た向きで描く。variant で向きを変える */
export function drawFlower(g: G, type: FlowerType, r: number, c: string, tip: string, open: number, variant: number) {
  if (!isSide(type)) {
    g.rotate([-0.35, 0.3, 0, 0.55][variant & 3])
    g.scale(1, [0.72, 0.8, 0.92, 0.62][variant & 3])
    g.rotate(variant - (1 - open) * 1.6)
  }
  FLOWERS[type](g, r, c, tip, open)
}

export function leaf(g: G, x: number, y: number, angle: number, L: number, color: string) {
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(L * 0.25, -L * 0.26, L * 0.7, -L * 0.22, L, 0)
  g.bezierCurveTo(L * 0.7, L * 0.12, L * 0.25, L * 0.14, 0, 0)
  g.fillStyle = color
  g.fill()
  g.strokeStyle = 'rgba(255,255,230,.3)'
  g.lineWidth = L * 0.03
  g.beginPath()
  g.moveTo(0, 0)
  g.quadraticCurveTo(L * 0.5, -L * 0.07, L * 0.9, 0)
  g.stroke()
  g.restore()
}

export interface Stem {
  x: number
  y: number
  angle: number
  /** 根元から 0〜1 の位置 */
  at: (t: number) => [number, number]
}
export function stem(
  g: G,
  x: number,
  y: number,
  h: number,
  lean: number,
  bend: number,
  push: number,
  width: number,
  color: string,
): Stem {
  const a = lean + bend
  const tx = x + (a * 0.62 + push * 0.5) * h
  const ty = y - h * (1 - Math.min(0.4, (a + push) ** 2 * 0.4))
  const cx = x + lean * h * 0.05
  const cy = y - h * 0.62
  g.beginPath()
  g.moveTo(x, y)
  g.quadraticCurveTo(cx, cy, tx, ty)
  g.strokeStyle = color
  g.lineWidth = width
  g.stroke()
  const at = (t: number): [number, number] => {
    const u = 1 - t
    return [u * u * x + 2 * u * t * cx + t * t * tx, u * u * y + 2 * u * t * cy + t * t * ty]
  }
  return { x: tx, y: ty, angle: a + push, at }
}

/** 土の中のタネ。(x, y) が中心 */
export function drawSeed(g: G, x: number, y: number, u: number, a: number) {
  if (a <= 0) return
  glow(g, x, y, 20 * u, '#ffdf94', 0.6 * a)
  g.save()
  g.globalAlpha = a
  g.translate(x, y)
  g.rotate(0.35)
  g.beginPath()
  g.moveTo(0, -7 * u)
  g.bezierCurveTo(3 * u, -4.5 * u, 5 * u, -1 * u, 4.4 * u, 2 * u)
  g.bezierCurveTo(3.6 * u, 5.6 * u, -3.6 * u, 5.6 * u, -4.4 * u, 2 * u)
  g.bezierCurveTo(-5 * u, -1 * u, -3 * u, -4.5 * u, 0, -7 * u)
  const f = g.createLinearGradient(-4 * u, -4 * u, 4 * u, 4 * u)
  f.addColorStop(0, '#fff6d8')
  f.addColorStop(0.5, '#f3d698')
  f.addColorStop(1, '#c98f4e')
  g.fillStyle = f
  g.fill()
  g.restore()
}

export interface PlantPose {
  x: number
  /** 根元（地面）の高さ */
  y: number
  /** 花が咲いたときの背丈 */
  height: number
  radius: number
  /** 0 タネ、1 芽、2 つぼみ、3 花。途中の値は成長の途中 */
  growth: number
  kind: Kind
  unit: number
  lean: number
  bend: number
  push: number
  nod: number
  leaf: string
  leafLight: string
  variant: number
  /** 描くたびに花びらを計算しないよう、咲ききった花は絵を使い回す */
  bloom?: HTMLCanvasElement
}

export const plantHeight = (growth: number) =>
  growth < 1 ? 0.36 * growth : growth < 2 ? lerp(0.36, 0.86, growth - 1) : lerp(0.86, 1, growth - 2)

/** 土から上の部分。いちばん上の位置を返す */
export function drawPlant(g: G, p: PlantPose): [number, number] {
  const { x, y, unit: u, growth: v, kind, radius: r } = p
  if (v < 0.05) return [x, y]
  g.lineCap = 'round'
  const s = stem(g, x, y, p.height * plantHeight(v), p.lean, p.bend, p.push, (1.1 + Math.min(1, v) * 0.65) * u, p.leaf)
  g.strokeStyle = alpha(p.leafLight, 0.7)
  g.lineWidth = 0.7 * u
  g.stroke()

  if (v < 2) {
    const k = clamp(v) * (1 - clamp(v - 1) * 0.55)
    leaf(g, s.x, s.y, -2.5, 22 * u * k, p.leafLight)
    leaf(g, s.x, s.y, -0.64, 22 * u * k, blend(p.leaf, p.leafLight, 0.5))
  }
  for (let j = 0; j < 3; j++) {
    const k = clamp((v - 1) * 2.2 - j * 0.3)
    if (k <= 0) continue
    const [a, b] = s.at(0.24 + j * 0.17)
    leaf(g, a, b, (j % 2 ? -0.55 : -2.6) + s.angle * 0.4, (21 - j * 4) * u * k, j % 2 ? blend(p.leaf, p.leafLight, 0.35) : p.leaf)
  }
  if (v <= 1) return [s.x, s.y]

  const open = smooth(clamp(v - 2))
  g.save()
  g.translate(s.x, s.y)
  g.rotate(s.angle * 0.75 + Math.sin(p.nod * 9) * p.nod * 0.25)
  if (open < 1) {
    const b = r * 0.42 * clamp(v - 1)
    g.save()
    g.globalAlpha = 1 - clamp(open * 2.5)
    g.beginPath()
    g.moveTo(0, b * 0.8)
    g.bezierCurveTo(-b * 1.1, b * 0.2, -b * 0.7, -b * 1.2, 0, -b * 1.75)
    g.bezierCurveTo(b * 0.7, -b * 1.2, b * 1.1, b * 0.2, 0, b * 0.8)
    const f = g.createLinearGradient(-b, 0, b, 0)
    f.addColorStop(0, kind.color)
    f.addColorStop(0.6, kind.tip)
    f.addColorStop(1, kind.color)
    g.fillStyle = f
    g.fill()
    for (const e of [-1, 0, 1]) leaf(g, 0, b * 0.9, -1.57 + e * 0.62, b * 1.55, e ? p.leaf : p.leafLight)
    g.restore()
  }
  if (open >= 1 && p.bloom) {
    g.drawImage(p.bloom, -p.bloom.width / 2, -p.bloom.height / 2)
  } else if (open > 0) {
    g.scale(lerp(0.35, 1, open), lerp(0.35, 1, open))
    drawFlower(g, kind.type, r, kind.color, kind.tip, open, p.variant)
  }
  g.restore()
  return [s.x, s.y]
}
