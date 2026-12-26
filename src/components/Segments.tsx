import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'

/** 横に並べて1つだけ選ぶ切り替え */
export function Segments<T extends string>({ label, value, options, onChange, className, itemClassName }: {
  /** 読み上げ用の名前 */
  label: string
  value: T
  options: readonly { id: T; label: string; className?: string }[]
  onChange: (value: T) => void
  className?: string
  itemClassName?: string
}) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      aria-label={label}
      value={value}
      // 選択中のものをもう一度押すと空になるので、無視する
      onValueChange={(v) => v && onChange(v as T)}
      className={className}
    >
      {options.map((option) => (
        <ToggleGroupItem key={option.id} value={option.id} className={cn(itemClassName, option.className)}>
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
