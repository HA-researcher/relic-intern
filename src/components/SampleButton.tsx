import type { ComponentProps } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { useSampleData } from '@/data/hooks'

/** 見本の花畑を開く。自分の記録はそのまま残る */
export function SampleButton(props: Pick<ComponentProps<typeof Button>, 'variant' | 'className'>) {
  const navigate = useNavigate()
  const { openSample } = useSampleData()
  return (
    <Button
      type="button"
      {...props}
      onClick={() => {
        openSample()
        void navigate('/')
      }}
    >
      見本の花畑を見る
    </Button>
  )
}
