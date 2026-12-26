import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useScene } from '@/lib/scene'
import { cn } from '@/lib/utils'
import { createMeadow, type MeadowEngine, type PlantInput } from './engine'
import { MeadowContext, type Fly } from './meadowContext'

const isTyping = () => document.activeElement?.matches('input, textarea') ?? false

/**
 * 画面の端から端まで広がる花畑。画面を移っても描き直さないよう、ルートの外側に1つだけ置く。
 * open のときは花畑を見せて動かし、それ以外の読む画面では、薄く覆って止める。
 */
export function Meadow({
  plants,
  ready,
  open,
  children,
}: {
  plants: PlantInput[]
  ready: boolean
  open: boolean
  children: ReactNode
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const soil = useRef<HTMLDivElement>(null)
  const engine = useRef<MeadowEngine>(null)
  const loaded = useRef(false)
  const { shown: season, night, bugs } = useScene()

  useEffect(() => {
    const el = canvas.current!
    const meadow = createMeadow(el, matchMedia('(prefers-reduced-motion: reduce)').matches)
    engine.current = meadow
    loaded.current = false
    let timer = 0
    let width = 0
    let height = 0
    const fit = () => {
      // アドレスバーの出入りくらいの差なら、描き直さずに伸び縮みさせる
      if (el.style.height || (el.clientWidth === width && Math.abs(el.clientHeight - height) < 100)) return
      width = el.clientWidth
      height = el.clientHeight
      meadow.resize(soil.current!.offsetHeight)
    }
    fit()
    const observer = new ResizeObserver(() => {
      // 文字を打つためにキーボードが出ても、花畑は縮めない
      const frame = el.parentElement!
      const covered = frame.clientWidth === width && frame.clientHeight < height - 100
      el.style.height = covered && (isTyping() || el.style.height) ? `${height}px` : ''
      clearTimeout(timer)
      timer = window.setTimeout(fit, 150)
    })
    observer.observe(el.parentElement!)
    return () => {
      observer.disconnect()
      clearTimeout(timer)
      meadow.destroy()
    }
  }, [])

  useEffect(() => engine.current?.setScene({ season, night, bugs }), [season, night, bugs])
  useEffect(() => {
    if (!ready) return
    engine.current?.setPlants(plants, loaded.current)
    loaded.current = true
  }, [plants, ready])
  useEffect(() => {
    if (ready) engine.current?.setOpen(open)
  }, [open, ready])

  useEffect(() => {
    if (!open) return
    const onMove = (e: PointerEvent) => engine.current?.point(e.clientX, e.clientY)
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest('a, button, input, textarea, label, nav, p, h1, [role]'))
        engine.current?.tap(e.clientX, e.clientY)
    }
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('click', onClick)
    return () => {
      removeEventListener('pointermove', onMove)
      removeEventListener('click', onClick)
    }
  }, [open])

  const fly = useCallback<Fly>((...args) => engine.current?.fly(...args), [])
  return (
    <MeadowContext value={fly}>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background">
        <canvas ref={canvas} className="absolute inset-x-0 top-0 h-full w-full [image-rendering:pixelated]" />
        <div ref={soil} className="invisible absolute bottom-0 h-[calc(15.5rem+env(safe-area-inset-bottom))] md:h-52" />
        <div className={cn('absolute inset-0 transition-opacity duration-500', open ? 'sky-veil' : 'page-veil')} />
      </div>
      {useMemo(() => children, [children])}
    </MeadowContext>
  )
}
