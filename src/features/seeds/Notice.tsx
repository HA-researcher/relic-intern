import type { ReactNode } from 'react'
import { Plant } from '@/components/Plant'

/** 0件、読み込み失敗など、中身がないときの表示 */
export function Notice({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-3 py-14 text-center">
      <Plant stage="seed" className="size-16" />
      <h2 className="text-lg font-bold">{title}</h2>
      {text && <p className="text-sm text-muted-foreground">{text}</p>}
      {children}
    </div>
  )
}
