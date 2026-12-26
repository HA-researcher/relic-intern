import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { useAuth } from '@/app/auth'
import { LoadError, Loading } from '@/components/LoadState'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useSeeds } from '@/data/hooks'
import { isPassActive, PASS_MONTHS, PASS_PRICE } from '@/features/account/pass'
import { journalToday } from '@/lib/date'
import type { Seed } from '@/types'
import { seedToMarkdown, toMarkdown } from './markdown'

export function ExportPage() {
  const { profile } = useAuth()
  const { data: seeds, isError, refetch } = useSeeds()
  if (isError) return <LoadError message="タネを読み込めませんでした。" onRetry={() => void refetch()} />
  if (!seeds) return <Loading />

  return (
    <div className="grid gap-6">
      <header>
        <Button asChild variant="ghost" className="-ml-4 text-muted-foreground">
          <Link to="/seeds">
            <ArrowLeft aria-hidden />
            タネ
          </Link>
        </Button>
        <h1 className="mt-2 text-2xl font-bold">記録を書き出す</h1>
        <p className="mt-2 leading-relaxed">
          ChatGPT や Claude などに貼ると、会社に合う経験を選んでもらえます。
        </p>
      </header>
      {seeds.length === 0 ? (
        <>
          <p>書き出せるタネが、まだありません。</p>
          <Button asChild size="lg"><Link to="/">今日の1問に答える</Link></Button>
        </>
      ) : isPassActive(profile?.pass_until ?? null, journalToday()) ? (
        <ExportForm seeds={seeds} />
      ) : (
        <Locked seeds={seeds} />
      )}
    </div>
  )
}

/** パスがないときは、1件だけ見本を見せる */
function Locked({ seeds }: { seeds: Seed[] }) {
  const sample = seeds.find((s) => s.answers.length > 0) ?? seeds[0]
  return (
    <>
      <Preview title="書き出しの見本（1件）" text={seedToMarkdown(sample)} />
      <section aria-label="パスの案内" className="grid gap-4">
        <p>
          {seeds.length}件すべての書き出しには、パスが必要です。{PASS_MONTHS}か月{PASS_PRICE}で、自動更新はありません。
        </p>
        <Button asChild size="lg"><Link to="/pass">パスを見る</Link></Button>
      </section>
    </>
  )
}

function ExportForm({ seeds }: { seeds: Seed[] }) {
  const [requirements, setRequirements] = useState('')
  const text = toMarkdown(seeds, requirements)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('全文をコピーしました')
    } catch {
      toast.error('コピーできませんでした。下の文章を長押しして選んでください。')
    }
  }

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `tanenote-${journalToday()}.md`
    link.click()
    // すぐに消すと、保存が始まる前に無効になるブラウザがある
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="requirements">会社が求めること（なくても書き出せます）</Label>
        <Textarea
          id="requirements"
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          placeholder="募集要項の「求める人物像」などを貼る"
          className="ruled max-h-80 min-h-30 rounded-none border-0 px-1 py-0"
        />
      </div>
      <div className="grid gap-3">
        <p className="text-sm leading-relaxed">
          人の名前やバイト先など、ほかの AI に渡したくないことが入っていないか、下の内容を確かめてください。
        </p>
        <Button size="lg" onClick={copy}>全文をコピーする</Button>
        <Button variant="outline" className="h-12" onClick={download}>ファイルで保存する（.md）</Button>
      </div>
      <Preview title={`書き出す内容（タネ${seeds.length}件）`} text={text} />
    </>
  )
}

function Preview({ title, text }: { title: string; text: string }) {
  return (
    <section>
      <h2 className="border-b border-print pb-1 text-sm font-bold">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed break-words whitespace-pre-wrap">{text}</p>
    </section>
  )
}
