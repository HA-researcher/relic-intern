import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn, countChars } from '@/lib/utils'
import type { PrSection } from '@/types'
import { roleLabel } from './quotes'

/** 下書きの1段落を直す欄 */
export function SectionEditor({ section, otherLength, limit, removable, saving, onCancel, onSave }: {
  section: PrSection
  otherLength: number
  limit: number
  removable: boolean
  saving: boolean
  onCancel: () => void
  onSave: (value: string) => void
}) {
  const id = useId()
  const [value, setValue] = useState(section.text)
  const total = otherLength + countChars(value)
  const blank = !value.trim()
  return (
    <section className="grid gap-3 py-4">
      <label htmlFor={id} className="text-sm font-bold text-muted-foreground">{roleLabel(section.role)}</label>
      <Textarea id={id} autoFocus value={value} onChange={(e) => setValue(e.target.value)} className="min-h-32 leading-relaxed" />
      <p className={cn('text-sm text-muted-foreground', total > limit && 'font-bold text-destructive')}>
        {blank && removable ? '空のまま保存すると、この段落を消します' : `全体で ${total} / ${limit}字`}
      </p>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onCancel}>やめる</Button>
        <Button disabled={saving || (blank && !removable)} onClick={() => onSave(value)}>保存する</Button>
      </div>
    </section>
  )
}
