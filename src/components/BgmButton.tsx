import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { setBgm, useBgm } from '@/lib/bgm'

/** 花畑を見せる画面に置く、音楽の入り切り */
export function BgmButton({ className }: { className?: string }) {
  const on = useBgm()
  const toggle = () => {
    setBgm(!on).catch(() => toast.error('音楽を読み込めませんでした。もう一度お試しください。'))
  }
  return (
    <Button type="button" variant="ghost" className={className} onClick={toggle}>
      {on ? '音楽を止める' : '音楽を流す'}
    </Button>
  )
}
