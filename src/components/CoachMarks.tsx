import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Button } from '@/components/ui/button'

export interface CoachStep {
  /** 指し示すもの。`data-guide` の値。画面になければ、説明だけを中央に出す */
  target: string
  title: string
  text: string
}

const GAP = 14
const EDGE = 20
const find = (target: string) => document.querySelector(`[data-guide="${target}"]`)

function useRect(target: string) {
  const [rect, setRect] = useState<DOMRect | null>(null)
  useLayoutEffect(() => {
    const el = find(target)
    const measure = () => setRect(el?.getBoundingClientRect() ?? null)
    el?.scrollIntoView({ block: 'nearest' })
    measure()
    addEventListener('resize', measure)
    addEventListener('scroll', measure, true)
    return () => {
      removeEventListener('resize', measure)
      removeEventListener('scroll', measure, true)
    }
  }, [target])
  return rect
}

/** 説明を、指し示すものに重ならない側へ置く。PC の左メニューでは右、ほかは上か下 */
function place(rect: DOMRect | null): { box: CSSProperties; arrow?: CSSProperties } {
  const width = Math.min(320, innerWidth - EDGE * 2)
  if (!rect) return { box: { width, left: (innerWidth - width) / 2, top: '38%' } }
  const x = rect.left + rect.width / 2
  if (innerWidth >= 768 && rect.right < innerWidth / 3)
    return { box: { width, left: rect.right + GAP, top: rect.top }, arrow: { left: -7, top: rect.height / 2 - 6 } }
  const left = Math.max(EDGE, Math.min(x - width / 2, innerWidth - width - EDGE))
  return rect.top + rect.height / 2 < innerHeight / 2
    ? { box: { width, left, top: rect.bottom + GAP }, arrow: { left: x - left - 6, top: -7 } }
    : { box: { width, left, bottom: innerHeight - rect.top + GAP }, arrow: { left: x - left - 6, bottom: -7 } }
}

/** 画面の一部を照らしながら、使い方を順番に説明する */
export function CoachMarks({ steps, onClose }: { steps: CoachStep[]; onClose: () => void }) {
  const [index, setIndex] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const id = useId()
  const step = steps[index]
  const last = index === steps.length - 1
  const rect = useRect(step.target)
  const { box, arrow } = place(rect)

  useEffect(() => {
    const el = dialog.current!
    // 後ろの画面は操作も読み上げもできなくなり、キーボードの移動も中に収まる
    if (!el.open) el.showModal()
    next.current?.focus()
    return () => el.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent backdrop:bg-transparent"
    >
      <div
        aria-hidden
        className="absolute rounded-xl shadow-[0_0_0_200vmax_var(--scrim)] transition-[left,top,width,height] duration-300"
        style={rect ? { left: rect.left - 6, top: rect.top - 6, width: rect.width + 12, height: rect.height + 12 } : { left: '50%', top: '50%', width: 0, height: 0 }}
      />
      <div className="absolute rounded-xl bg-popover p-5 pb-3 text-popover-foreground" style={box}>
        {arrow && <span aria-hidden className="absolute size-3.5 rotate-45 bg-popover" style={arrow} />}
        <div aria-live="polite" className="relative">
          <h2 id={`${id}-title`} className="text-lg font-bold">{step.title}</h2>
          <p id={`${id}-text`} className="mt-1 leading-relaxed">{step.text}</p>
        </div>
        <div className="relative mt-3 flex items-center gap-1">
          <p className="mr-auto text-sm text-muted-foreground tabular-nums">
            <span className="sr-only">全{steps.length}つのうち{index + 1}つ目</span>
            <span aria-hidden>{index + 1} / {steps.length}</span>
          </p>
          {!last && <Button variant="ghost" className="px-3" onClick={onClose}>とばす</Button>}
          <Button ref={next} onClick={() => (last ? onClose() : setIndex(index + 1))}>{last ? 'はじめる' : '次へ'}</Button>
        </div>
      </div>
    </dialog>
  )
}
