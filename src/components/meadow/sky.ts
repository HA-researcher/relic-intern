import type { Season } from '@/lib/scene'
import { alpha, blend, clamp, glow, lerp, makeCanvas, random, TAU } from './draw'
import type { SeasonTheme } from './themes'

export interface View {
  w: number
  h: number
  /** 地面の高さ */
  ground: number
  /** 絵の部品の大きさの単位 */
  u: number
  portrait: boolean
}

export const moonAt = ({ w, ground, portrait }: View): [number, number] => [
  w * (portrait ? 0.8 : 0.93),
  ground * (portrait ? 0.62 : 0.3),
]

/** 雲と星を除いた空と丘。季節と昼夜ごとに1度だけ描く */
export function paintSky(view: View, t: SeasonTheme, season: Season, night: 0 | 1, noise: Float32Array) {
  const { w, h, ground, u } = view
  const R = random(90 + season * 2 + night)
  const [canvas, g] = makeCanvas(w, h, true)
  const f = g.createLinearGradient(0, 0, 0, ground * 0.9)
  t.sky[night].forEach((c, i) => f.addColorStop([0, 0.36, 0.7, 1][i], c))
  g.fillStyle = f
  g.fillRect(0, 0, w, h)
  glow(g, w * 0.36, ground * 0.76, Math.max(w * 0.55, ground * 0.5), t.sun[night], night ? 0.5 : 0.85, 0.38)

  if (night) {
    const [x, y] = moonAt(view)
    const r = 19 * u
    glow(g, x, y, r * 6, t.sun[1], 0.5, 0.38)
    g.fillStyle = blend(t.sun[1], '#ffffff', 0.4)
    g.beginPath()
    g.arc(x, y, r, 0, TAU)
    g.fill()
    g.fillStyle = alpha(t.sky[1][2], 0.22)
    for (const [a, b, q] of [
      [-0.3, -0.25, 0.28],
      [0.25, 0.1, 0.2],
      [-0.1, 0.42, 0.24],
      [0.4, -0.4, 0.12],
    ]) {
      g.beginPath()
      g.arc(x + a * r, y + b * r, q * r, 0, TAU)
      g.fill()
    }
    g.save()
    g.translate(w * 0.35, ground * 0.34)
    if (t.nightSky === 'milkyway') {
      // 天の川
      g.rotate(-0.6)
      for (let i = 0; i < 900; i++) {
        g.fillStyle = `rgba(210,235,255,${0.08 + R() * 0.2})`
        g.fillRect((R() - 0.5) * w * 1.7, (R() + R() + R() - 1.5) * ground * 0.15, 1 + R() * 2, 1)
      }
    } else if (t.nightSky === 'aurora') {
      // オーロラ
      g.rotate(-0.22)
      const tall = ground * 0.22
      for (let i = 0; i < 240; i++) {
        const y = Math.sin(i * 0.05) * ground * 0.06 + Math.sin(i * 0.13) * ground * 0.02
        const q = g.createLinearGradient(0, y - tall, 0, y)
        q.addColorStop(0, 'rgba(120,160,255,0)')
        q.addColorStop(0.7, `rgba(110,235,205,${0.05 + 0.06 * Math.abs(Math.sin(i * 0.4))})`)
        q.addColorStop(1, 'rgba(150,255,220,0)')
        g.fillStyle = q
        g.fillRect((i / 240 - 0.5) * w * 1.6, y - tall, w / 110, tall)
      }
    }
    g.restore()
  }

  // 遠くの丘
  for (const [a, up, k] of [
    [0.45, 0.11, 1],
    [0.7, 0.06, 2.3],
  ]) {
    g.beginPath()
    g.moveTo(0, h)
    for (let x = 0; x <= w + 3; x += 3)
      g.lineTo(x, ground * (0.87 - up - Math.sin((x / w) * 5 * k + k) * 0.022 - Math.sin((x / w) * 13 + k) * 0.009))
    g.lineTo(w, h)
    const q = g.createLinearGradient(0, ground * (0.83 - up), 0, ground * 0.94)
    q.addColorStop(0, alpha(t.hill[night], a))
    q.addColorStop(1, alpha(t.sky[night][3], 0.4))
    g.fillStyle = q
    g.fill()
  }

  // 紙のようなざらつき
  const image = g.getImageData(0, 0, w, h)
  for (let i = 0; i < image.data.length; i += 4) {
    const v = (noise[i >> 2] - 0.5) * 7
    for (let k = 0; k < 3; k++) image.data[i + k] += v
  }
  g.putImageData(image, 0, 0)
  return { canvas, pixels: new Uint32Array(image.data.buffer) }
}

/** 雲の [横の位置, 高さ, 流れる速さ] */
export const CLOUDS = [
  [0.06, 0.56, 1.1],
  [0.93, 0.42, 0.8],
  [0.5, 0.16, 0.5],
  [1.2, 0.65, 1.3],
  [0.56, 0.63, 0.7],
]

export function paintCloud(view: View, t: SeasonTheme, i: number, season: Season, night: 0 | 1) {
  const R = random(300 + i * 7)
  const w = [210, 250, 130, 170, 110][i] * view.u * (view.portrait ? 0.85 : 1.15)
  const h = w * 0.72
  const [lit, shade] = t.cloud[night]
  const tall = season === 1 && i < 2 ? 1.35 : 1
  const puffs: [number, number, number][] = []
  for (let k = 0; k < 3 + (i % 2); k++) {
    const cx = w * (0.3 + 0.4 * R())
    const top = (0.2 + 0.24 * R()) * w * 0.8 * tall
    const rw = w * (0.16 + 0.12 * R())
    for (let j = 0; j < 26; j++) {
      const a = R() * 2 - 1
      const v = R()
      const r = w * (0.03 + 0.06 * (1 - v) * (0.4 + R()))
      puffs.push([clamp(cx + a * rw * (1.25 - v * 0.8), r + 2, w - r - 2), h * 0.8 - v * top * (1 - a * a * 0.7), r])
    }
  }
  for (let j = 0; j < 26; j++) {
    const a = (j + 0.5) / 26
    const r = w * (0.025 + 0.045 * Math.sin(a * Math.PI) * (0.5 + R() * 0.7))
    puffs.push([lerp(r + 2, w - r - 2, a), h * 0.8 - r * 0.4, r])
  }

  const [mask, m] = makeCanvas(w, h)
  for (const [x, y, r] of puffs) {
    m.beginPath()
    m.arc(x, y, r, 0, TAU)
    m.fill()
  }
  const [body, g] = makeCanvas(w, h)
  const f = g.createLinearGradient(0, h * 0.12, 0, h * 0.86)
  f.addColorStop(0, lit)
  f.addColorStop(0.45, blend(lit, shade, 0.35))
  f.addColorStop(1, shade)
  g.fillStyle = f
  g.fillRect(0, 0, w, h)
  puffs.sort((p, q) => p[1] - q[1])
  for (const [x, y, r] of puffs) {
    glow(g, x + 0.25 * r, y + 0.45 * r, r * 1.15, shade, 0.34, 0.7)
    glow(g, x - 0.28 * r, y - 0.32 * r, r * 0.95, lit, 0.62, 0.7)
  }
  g.globalCompositeOperation = 'destination-in'
  g.drawImage(mask, 0, 0)
  g.globalCompositeOperation = 'destination-out'
  const fade = g.createLinearGradient(0, h * 0.5, 0, h * 0.86)
  fade.addColorStop(0, 'rgba(0,0,0,0)')
  fade.addColorStop(1, '#000')
  g.fillStyle = fade
  g.fillRect(0, 0, w, h)

  // 半分に縮めて戻し、輪郭をやわらげる
  const [small, s] = makeCanvas(w / 2.2, h / 2.2)
  s.imageSmoothingQuality = 'high'
  s.drawImage(body, 0, 0, small.width, small.height)
  const [out, o] = makeCanvas(w, h)
  o.imageSmoothingQuality = 'high'
  o.drawImage(small, 0, 0, w, h)
  o.globalAlpha = 0.55
  o.drawImage(body, 0, 0)
  return out
}
