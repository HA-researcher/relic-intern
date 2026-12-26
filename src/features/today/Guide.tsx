import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { CoachMarks, type CoachStep } from '@/components/CoachMarks'
import { isGuideSeen, markGuideSeen } from '@/lib/guide'
import { useMode } from '@/lib/mode'

const stepsOf = (esteem: boolean): CoachStep[] => [
  { target: 'question', title: '1日1問に答える', text: '思い出したことを、そのままの言葉で書きます。1行でも大丈夫です。' },
  { target: 'skip', title: '答えにくい日は', text: '別の質問に変えるか、休めます。休んでも、貯まったタネは減りません。' },
  { target: '/seeds', title: '書いた言葉はタネになる', text: 'ここに貯まります。質問に答えるほど育って、花に近づきます。' },
  esteem
    ? { target: '/pr', title: '言葉の記録を見る', text: '強みを選ぶと、あなたの言葉を引用した記録ができます。' }
    : { target: '/pr', title: 'タネから自己PRを作る', text: '強みを選ぶと、あなたの言葉を引用した下書きができます。' },
]

/** 最初の演出で、花畑の形が見えてくるまで待つ時間。長いと、案内の前に書き始めてしまう */
const AFTER_OPENING = 2500

/** はじめて開いたときに1度だけ、使い方を案内する。設定から、もう一度見られる */
export function Guide() {
  const navigate = useNavigate()
  const asked = useLocation().state?.guide === true
  const mode = useMode()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!asked && isGuideSeen()) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(() => {
      // もう書き始めていたら邪魔をせず、次に開いたときに案内する
      const field = document.querySelector('textarea')
      if (!asked && field && (field === document.activeElement || field.value)) return
      setOpen(true)
    }, asked || still ? 400 : AFTER_OPENING)
    return () => clearTimeout(timer)
  }, [asked])

  if (!open) return null
  const close = () => {
    markGuideSeen()
    setOpen(false)
    // 再読み込みで、もう一度出ないようにする
    if (asked) void navigate('/', { replace: true, state: null })
  }
  return <CoachMarks steps={stepsOf(mode === 'esteem')} onClose={close} />
}
