import { Search, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

/**
 * 検索欄。URL の更新は少し遅れて届くので、入力中の文字は input 自身に持たせる
 * （URL の値を value に戻すと、日本語の変換が途切れてしまう）。
 */
export function SeedSearch({ q, onSearch }: { q: string; onSearch: (q: string) => void }) {
  const ref = useRef<HTMLInputElement>(null)

  // 「条件をクリア」や下タブで URL だけが変わったときに合わせる
  useEffect(() => {
    if (ref.current && ref.current !== document.activeElement) ref.current.value = q
  }, [q])

  return (
    <search className="relative block">
      <Search aria-hidden className="absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground" />
      <Input
        ref={ref}
        type="text"
        enterKeyHint="search"
        aria-label="キーワードで探す"
        placeholder="キーワードで探す"
        defaultValue={q}
        className="pr-12 pl-11"
        onChange={(e) => {
          if (!(e.nativeEvent as InputEvent).isComposing) onSearch(e.target.value)
        }}
        onCompositionEnd={(e) => onSearch(e.currentTarget.value)}
      />
      {q && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="キーワードを消す"
          className="absolute top-0.5 right-0.5"
          onClick={() => {
            ref.current!.value = ''
            ref.current!.focus()
            onSearch('')
          }}
        >
          <X aria-hidden />
        </Button>
      )}
    </search>
  )
}
