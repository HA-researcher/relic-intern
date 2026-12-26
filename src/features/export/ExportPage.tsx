import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '@/app/auth'
import { ChipItem } from '@/components/ChipItem'
import { LoadError, Loading } from '@/components/LoadState'
import { PageHeader } from '@/components/PageHeader'
import { RuledTextarea } from '@/components/RuledTextarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { ToggleGroup } from '@/components/ui/toggle-group'
import { useSeeds } from '@/data/hooks'
import { BETA, canUsePaid, PASS_MONTHS, PASS_PRICE } from '@/features/account/pass'
import { track } from '@/lib/analytics'
import { copyText } from '@/lib/copyText'
import { journalToday } from '@/lib/date'
import { useMode } from '@/lib/mode'
import type { Seed } from '@/types'
import { requestText, seedToMarkdown, toMarkdown, type Purpose } from './markdown'

const PURPOSES: { id: Purpose; label: string }[] = [
  { id: 'match', label: '会社に合う経験を選ぶ' },
  { id: 'tidy', label: 'いらない記録を整理する' },
  { id: 'move', label: '別の端末に引き継ぐ' },
]

export function ExportPage() {
  const { profile } = useAuth()
  const { data: seeds, isError, refetch } = useSeeds()
  if (isError) return <LoadError message="タネを読み込めませんでした。" onRetry={() => void refetch()} />
  if (!seeds) return <Loading />

  return (
    <div className="grid gap-6">
      <PageHeader back={{ to: '/seeds', label: 'タネ' }} title="記録を書き出す">
        <p className="mt-2 leading-relaxed">
          ChatGPT や Claude などに渡したり、別の端末に引き継いだりできます。
        </p>
      </PageHeader>
      {seeds.length === 0 ? (
        <>
          <p>書き出せるタネが、まだありません。</p>
          <Button asChild size="lg"><Link to="/">今日の1問に答える</Link></Button>
        </>
      ) : canUsePaid(profile?.pass_until ?? null, journalToday()) ? (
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
  // 就活の使いみちは、就活モードのときだけ最初に出す
  const purposes = useMode() === 'job' ? PURPOSES : [...PURPOSES].reverse()
  const [purpose, setPurpose] = useState<Purpose>(purposes[0].id)
  const text = toMarkdown(seeds, purpose, requirements)
  const request = requestText(purpose, requirements)

  const failed = 'コピーできませんでした。下の文章を長押しして選んでください。'
  const copyAll = async () => {
    const copied = await copyText(text, { done: '全文をコピーしました', failed })
    if (copied) track('records_exported', { purpose, method: 'copy' })
  }
  const copyRequest = () => copyText(request, { done: '依頼文をコピーしました', failed })

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `tanenote-${journalToday()}.md`
    link.click()
    track('records_exported', { purpose, method: 'file' })
    // すぐに消すと、保存が始まる前に無効になるブラウザがある
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  return (
    <>
      <div className="grid gap-2">
        <p className="text-sm font-medium">使いみち</p>
        <ToggleGroup
          type="single"
          spacing={2}
          aria-label="使いみち"
          value={purpose}
          // 選択中のものをもう一度押すと空になるので、無視する
          onValueChange={(v) => v && setPurpose(v as Purpose)}
          className="flex-wrap"
        >
          {purposes.map(({ id, label }) => <ChipItem key={id} value={id}>{label}</ChipItem>)}
        </ToggleGroup>
      </div>
      {purpose === 'match' && <div className="grid gap-2">
        <Label htmlFor="requirements">会社が求めること（なくても書き出せます）</Label>
        <RuledTextarea
          id="requirements"
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          placeholder="募集要項の「求める人物像」などを貼る"
          className="max-h-80 min-h-30"
        />
      </div>}
      {purpose !== 'match' && (
        <p className="leading-relaxed">
          {purpose === 'tidy'
            ? 'AI の返事は「記録を取り込む」に貼ります。消す記録は、そこで自分で選べます。'
            : `新しい端末の「記録を取り込む」で読み込みます。${BETA ? '製品版が出たら、同じ方法で記録を移せます。自己PRの下書きは' : '自己PRの下書きとパスは'}引き継がれません。`}
          <Link to="/import" className="ml-1 inline-flex min-h-11 items-center underline decoration-print underline-offset-[6px]">記録を取り込む</Link>
        </p>
      )}
      <div className="grid gap-3">
        {purpose !== 'move' && (
          <p className="text-sm leading-relaxed">
            人の名前やバイト先など、ほかの AI に渡したくないことが入っていないか、下の内容を確かめてください。
          </p>
        )}
        <Button size="lg" onClick={() => void copyAll()}>{request ? '依頼文と記録をコピーする' : '記録をコピーする'}</Button>
        <Button variant="outline" className="h-12" onClick={download}>ファイルで保存する（.md）</Button>
        {request && (
          <Button variant="ghost" onClick={() => void copyRequest()}>依頼文だけをコピーする</Button>
        )}
      </div>
      {request && <Preview title="AIへの依頼文" text={request} />}
      <Preview title={`記録（タネ${seeds.length}件）`} text={toMarkdown(seeds, 'move')} />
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
