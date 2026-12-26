import { ArrowLeft, Check, Minus } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { useAuth } from '@/app/auth'
import { Plant } from '@/components/Plant'
import { Button } from '@/components/ui/button'
import { track } from '@/lib/analytics'
import { journalToday } from '@/lib/date'
import { BETA, formatPassUntil, isPassActive, PASS_MONTHS, PASS_PRICE, passUntilFrom } from './pass'

const FEATURES = [
  { label: '1日1問と単語メモ', free: true },
  { label: '振り返りの文章づくり', free: true },
  { label: 'タネの一覧、検索、カレンダー', free: true },
  { label: '書き出した記録の取り込み', free: true },
  { label: '自己PR・ガクチカの下書き作成', free: false },
  { label: '文字数、応募先、文体に合わせた作り分け', free: false },
  { label: 'ほかのAIに渡せる、記録の書き出し', free: false },
]

function Mark({ included }: { included: boolean }) {
  const Icon = included ? Check : Minus
  return (
    <>
      <Icon aria-hidden className={included ? 'mx-auto size-5' : 'mx-auto size-5 text-muted-foreground'} />
      <span className="sr-only">{included ? '使える' : '含まれない'}</span>
    </>
  )
}

export function PassPage() {
  const { profile, updateProfile } = useAuth()
  const today = journalToday()
  const passUntil = profile?.pass_until ?? null
  const active = isPassActive(passUntil, today)

  const purchase = async () => {
    await updateProfile({ pass_until: passUntilFrom(today) })
    track('pass_started_demo')
    toast.success('パスが有効になりました（デモ）')
  }

  return (
    <div className="grid gap-6">
      <header>
        <Button asChild variant="ghost" className="-ml-4 text-muted-foreground">
          <Link to="/settings">
            <ArrowLeft aria-hidden />
            設定
          </Link>
        </Button>
        <h1 className="mt-2 text-2xl font-bold">{BETA ? 'ベータ版は、全機能無料' : '1か月パス'}</h1>
        <p className="mt-2 leading-relaxed text-muted-foreground">
          {BETA
            ? 'ベータ版で書いた記録は、無料で製品版へ移せるようにします。'
            : '記録はずっと無料。自己PRを書く時期だけ、パスを使う。'}
        </p>
      </header>

      {BETA && (
        <div>
          <Button asChild variant="outline" className="h-12 w-full"><Link to="/export">記録を書き出す</Link></Button>
          <h2 className="mt-8 font-bold">製品版の予定</h2>
          <p className="mt-2 leading-relaxed">
            記録は無料のまま。自己PRを書く時期だけ、{PASS_MONTHS}か月{PASS_PRICE}のパスを使う形を考えています。
          </p>
        </div>
      )}

      <table className="w-full">
        <caption className="sr-only">無料とパスでできることの比較</caption>
        <thead>
          <tr className="border-b">
            <th scope="col" className="py-3 pr-3 text-left font-bold">できること</th>
            <th scope="col" className="w-16 py-3 font-bold">無料</th>
            <th scope="col" className="w-20 bg-muted py-3 font-bold">パス</th>
          </tr>
        </thead>
        <tbody>
          {FEATURES.map(({ label, free }) => (
            <tr key={label} className="border-b last:border-b-0">
              <th scope="row" className="py-3 pr-3 text-left font-normal">{label}</th>
              <td className="py-3 text-center"><Mark included={free} /></td>
              <td className="bg-muted py-3 text-center"><Mark included /></td>
            </tr>
          ))}
        </tbody>
      </table>

      {!BETA && <section aria-label="購入" className="grid gap-4 border border-print p-5">
        {active ? (
          <>
            <div role="status" className="flex items-center gap-4">
              <Plant stage="flower" className="size-14" />
              <div>
                <p className="font-bold">パスは有効です</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatPassUntil(passUntil)}まで使えます。自動更新はありません。
                </p>
              </div>
            </div>
            <Button asChild variant="outline" className="h-12"><Link to="/export">記録を書き出す</Link></Button>
          </>
        ) : (
          <>
            <p>
              <span className="text-2xl font-bold">{PASS_PRICE}</span>
              <span className="ml-2 text-muted-foreground">/ {PASS_MONTHS}か月</span>
            </p>
            <p>1か月でやりきれば、{PASS_PRICE}だけ。自動更新はありません。</p>
            <Button size="lg" onClick={purchase}>
              パスを購入する（デモ）
            </Button>
          </>
        )}
        <p className="text-sm text-muted-foreground">
          まだ決済は行われず、料金はかかりません。パスがなくても、下書きの作成を試せます。
        </p>
      </section>}
    </div>
  )
}
