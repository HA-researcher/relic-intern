import { Button } from '@/components/ui/button'
import { copyText } from '@/lib/copyText'
import { isInAppBrowser } from '@/lib/inAppBrowser'

/** 書き始めてからでは記録を移せないので、登録やログインの前に知らせる */
export function InAppBrowserNote() {
  if (!isInAppBrowser(navigator.userAgent)) return null
  const copy = () =>
    copyText(location.href, {
      done: 'URLをコピーしました',
      failed: 'コピーできませんでした。右上などのメニューから、ブラウザで開いてください。',
    })
  return (
    <aside aria-label="続けて使う方へ" className="grid gap-2 border border-print p-4">
      <p className="leading-relaxed">
        続けて使うなら、Safari か Chrome で開いてください。いまの画面で書いた記録は、ほかのブラウザには出てきません。
      </p>
      <Button type="button" variant="outline" onClick={() => void copy()}>URLをコピーする</Button>
    </aside>
  )
}
