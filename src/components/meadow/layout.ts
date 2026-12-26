import { TAU } from './draw'
import type { View } from './sky'

export interface Grass {
  x: number
  h: number
  k: number
  lean: number
}
export interface FieldFlower extends Grass {
  pick: number
  r: number
  variant: number
  side: number
}

export type Layout = ReturnType<typeof layOut>

/**
 * 画面の大きさに合わせて、草花、星、石、粒の場所を決める。
 * 乱数 R を引く順番が変わると、別の花畑になる
 */
export function layOut(view: View, R: () => number) {
  const { w, h, ground, u, portrait } = view
  const count = Math.round(w / u / 5.4)
  const field = Array.from({ length: count }, (_, i) => {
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
  const blades = [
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
  const blurred = Array.from({ length: near }, (_, i) => ({
    x: portrait ? (i % 2 ? w * (0.98 + R() * 0.04) : w * (R() * 0.04 - 0.03)) : w * (0.62 + ((i + R()) / near) * 0.42),
    y: ground * (portrait ? 0.84 + R() * 0.1 : 0.88 + R() * 0.1),
    r: (11 + R() * 9) * u,
    pick: (R() * 3) | 0,
    variant: (R() * 4) | 0,
  }))
  const stars = Array.from({ length: ((w * ground) / 1300) | 0 }, () => ({
    x: (R() * w) | 0,
    y: (Math.pow(R(), 1.4) * ground * 0.78) | 0,
    phase: R() * TAU,
    b: 0.3 + R() * 0.7,
    big: R() > 0.92,
  }))
  const stones = Array.from({ length: ((w * (h - ground)) / (260 * u * u)) | 0 }, () => ({
    x: R() * w,
    y: ground + (6 + R() * R() * 150) * u,
    r: (0.5 + R() * R() * 1.8) * u,
    light: R() > 0.45,
  }))
  const noise = new Float32Array(w * h).map(() => R())
  const turnDelay = new Float32Array(w * h)
  const gatherDelay = new Float32Array(w * h)
  for (let y = 0, o = 0; y < h; y++)
    for (let x = 0; x < w; x++, o++) {
      turnDelay[o] = (x / w) * 2.1 + (1 - y / h) * 0.5 + noise[o] * 0.9
      gatherDelay[o] = (1 - y / h) * 1.5 + Math.abs(x / w - 0.5) * 0.7 + noise[o] * 1.1
    }
  return { field, blades, blurred, stars, stones, noise, turnDelay, gatherDelay }
}
