import { clamp, lerp, makeCanvas, rgb, smooth } from './draw'
import type { Layout } from './layout'
import type { View } from './sky'

/* 景色や文字を、1粒ずつに分けて動かす。gathered と turned は、始まってからの秒数 */

/** 空の中へ、粒が集まって景色になる */
export function gather(
  to: Uint32Array,
  from: Uint32Array,
  sky: Uint32Array,
  night: boolean,
  view: View,
  { noise, gatherDelay }: Layout,
  gathered: number,
) {
  const { w, h } = view
  const fade = smooth(clamp(gathered / 2.2))
  const [r0, g0, b0] = rgb(night ? '#0c1230' : '#f4f1e4')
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
export function turn(
  to: Uint32Array,
  from: Uint32Array,
  next: Uint32Array,
  { w, u }: View,
  { noise, turnDelay }: Layout,
  turned: number,
) {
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

/** 入力欄に見えている文字を、canvas の上の粒の場所に変える */
export function textDots(
  field: HTMLTextAreaElement,
  text: string,
  canvasWidth: number,
  shownWidth: number,
  toCanvas: (x: number, y: number) => [number, number],
) {
  const box = field.getBoundingClientRect()
  const style = getComputedStyle(field)
  const [x0, y0] = toCanvas(box.left + parseFloat(style.paddingLeft), box.top)
  const z = canvasWidth / shownWidth
  const line = parseFloat(style.lineHeight) * z
  const width = field.clientWidth * z - 8 * z
  const [c, g] = makeCanvas(canvasWidth, Math.max(1, box.height * z), true)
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
  return { dots, x0, width }
}
