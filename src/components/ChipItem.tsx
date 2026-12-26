import type { ComponentProps } from 'react'
import { ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'
import { PenCircle } from './PenCircle'

/** 用紙に並んだ選択肢。選ぶとペンで丸く囲む。ToggleGroup（spacing={2}）の中で使う */
export function ChipItem({ className, children, ...props }: ComponentProps<typeof ToggleGroupItem>) {
  return (
    <ToggleGroupItem
      className={cn(
        'relative h-11 max-w-full border-0 px-3.5 text-base font-normal hover:bg-transparent hover:text-foreground hover:underline hover:decoration-print hover:underline-offset-[6px] data-[state=on]:bg-transparent data-[state=on]:font-bold',
        className,
      )}
      {...props}
    >
      {children}
      <PenCircle />
    </ToggleGroupItem>
  )
}
