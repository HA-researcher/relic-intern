import type { ComponentProps } from 'react'
import { ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'

/** 丸い選択チップ。ToggleGroup（variant="outline" spacing={2}）の中で使う */
export function ChipItem({ className, ...props }: ComponentProps<typeof ToggleGroupItem>) {
  return (
    <ToggleGroupItem
      className={cn('h-11 max-w-full rounded-full px-4 data-[state=on]:border-foreground', className)}
      {...props}
    />
  )
}
