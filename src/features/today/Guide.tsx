import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { CoachMarks, type CoachStep } from '@/components/CoachMarks'
import { useCopy } from '@/lib/copy'
import { isGuideSeen, markGuideSeen } from '@/lib/guide'

/** どちらのモードでも同じ説明。続きは copy.ts から足す */
const STEPS: CoachStep[] = [
  { target: 'question', title: '1日1問に答える', text: '思い出したことを、そのままの言葉で書きます。1行でも大丈夫です。' },
  { target: 'skip', title: '答えにくい日は', text: '別の質問に変えるか、休めます。休んでも、貯まったタネは減りません。' },
]

/** 最初の演出で、花畑の形が見えてくるまで待つ時間。長いと、案内の前に書き始めてしまう */
const AFTER_OPENING = 2500

/** はじめの1問に答えたあと、次に質問が出たときに1度だけ、使い方を案内する。設定から、もう一度見られる */
export function Guide({ auto }: { auto: boolean }) {
  const navigate = useNavigate()
  const { guide } = useCopy()
  const asked = useLocation().state?.guide === true
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!asked && (!auto || isGuideSeen())) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(() => {
      // もう書き始めていたら邪魔をせず、次に開いたときに案内する
      const field = document.querySelector('textarea')
      if (!asked && field && (field === document.activeElement || field.value)) return
      setOpen(true)
    }, asked || still ? 400 : AFTER_OPENING)
    return () => clearTimeout(timer)
  }, [asked, auto])

  if (!open) return null
  const close = () => {
    markGuideSeen()
    setOpen(false)
    // 再読み込みで、もう一度出ないようにする
    if (asked) void navigate('/', { replace: true, state: null })
  }
  return <CoachMarks steps={[...STEPS, { target: '/seeds', ...guide.seeds }, { target: '/pr', ...guide.pr }]} onClose={close} />
}
