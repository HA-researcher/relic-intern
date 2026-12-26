import type { Season } from '@/lib/scene'
import { alpha, blend, makeCanvas, type G } from './draw'
import { LIGHT, PALETTE } from './palette'
import { moonAt, type View } from './sky'

/** lit に描いた植物を塗り直す。shape と edge は、そのための下書き */
export const makeLightLayers = (w: number, h: number) => ({
  lit: makeCanvas(w, h),
  shape: makeCanvas(w, h),
  edge: makeCanvas(w, h),
})
export type LightLayers = ReturnType<typeof makeLightLayers>

/** 植物の層をその場の光で塗り直して重ねる。上は空の光、根元は草の影、縁は月や太陽の光 */
export function shine(g: G, { lit: L, shape: M, edge: E }: LightLayers, view: View, season: Season, night: 0 | 1, depth = 1) {
  const { w, h, ground, u, portrait } = view
  const l = LIGHT[season][night]
  const sky = PALETTE[season].sky[night]
  const [lx, ly] = night ? moonAt(view) : [w * 0.36, ground * 0.7]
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
    E[1].drawImage(M[0], d * o, night ? o : (o * 0.6) | 0)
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
  down.addColorStop(0.5, blend(l.top, l.base, night ? 0.28 : 0.16))
  down.addColorStop(1, blend(l.top, l.base, depth))
  wash('multiply', down)
  wash('source-over', alpha(l.air, l.airAlpha))
  const lamp = c.createRadialGradient(lx, ly, 0, lx, ly, Math.max(w, h) * 0.5)
  lamp.addColorStop(0, alpha(l.rim, night ? 0.5 : 0.4))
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
  through.addColorStop(0, alpha(horizon, night ? 0.24 : 0.1))
  through.addColorStop(1, alpha(horizon, night ? 0.06 : 0))
  wash('screen', through)
  c.globalAlpha = l.rimAlpha
  c.drawImage(E[0], 0, 0)
  c.globalAlpha = 1
  c.globalCompositeOperation = 'destination-in'
  c.drawImage(M[0], 0, 0)
  c.globalCompositeOperation = 'source-over'
  g.drawImage(L[0], 0, 0)
}
