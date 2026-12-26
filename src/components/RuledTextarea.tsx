import type { ComponentProps } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

/** 罫線の上に書き込む欄。箱で囲まない */
export function RuledTextarea({ className, ...props }: ComponentProps<typeof Textarea>) {
  return <Textarea className={cn('ruled rounded-none border-0 px-1 py-0', className)} {...props} />
}
