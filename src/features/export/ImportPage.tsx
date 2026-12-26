import { ArrowLeft } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { LoadError, Loading } from '@/components/LoadState'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useImportSeeds, useSeeds } from '@/data/hooks'
import { track } from '@/lib/analytics'
import { formatDate } from '@/lib/date'
import { seedTitle } from '@/lib/stage'
import type { Seed } from '@/types'
import { compare, parseMarkdown } from './parse'

export function ImportPage() {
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
        <h1 className="mt-2 text-2xl font-bold">記録を取り込む</h1>
        <p className="mt-2 leading-relaxed">
          書き出した記録や、AI に整理してもらった記録を読み込みます。
        </p>
      </header>
      <ImportForm seeds={seeds} />
    </div>
  )
}

function ImportForm({ seeds }: { seeds: Seed[] }) {
  const navigate = useNavigate()
  const importSeeds = useImportSeeds()
  const fileInput = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  const [checked, setChecked] = useState<string[]>([])

  const { records, unreadable } = parseMarkdown(text)
  const { added, existing, missing } = compare(records, seeds)
  const removing = missing.filter((s) => checked.includes(s.id))
  const busy = importSeeds.isPending

  const change = (next: string) => {
    setText(next)
    setChecked([])
  }

  const openFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // 同じファイルをもう一度選んでも反応するようにする
    e.target.value = ''
    if (!file) return
    try {
      change(await file.text())
    } catch {
      toast.error('ファイルを読めませんでした。もう一度お試しください。')
    }
  }

  const run = async () => {
    try {
      await importSeeds.mutateAsync({ records: added, deleteIds: removing.map((s) => s.id) })
      track('records_imported', { added: added.length, removed: removing.length })
      toast.success(
        [added.length > 0 && `${added.length}件を加えました`, removing.length > 0 && `${removing.length}件を消しました`]
          .filter(Boolean).join('。'),
      )
      navigate('/seeds')
    } catch {
      toast.error('取り込めませんでした。いまの記録はそのまま残っています。')
    }
  }

  const action = busy
    ? '取り込んでいます…'
    : [added.length > 0 && `${added.length}件を加える`, removing.length > 0 && `${removing.length}件を消す`]
        .filter(Boolean).join('、') || '取り込む'

  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="records">書き出した文章か、AI の返事を貼る</Label>
        <Textarea
          id="records"
          value={text}
          disabled={busy}
          onChange={(e) => change(e.target.value)}
          className="ruled max-h-60 min-h-30 rounded-none border-0 px-1 py-0"
        />
        <input ref={fileInput} type="file" aria-label="記録のファイル" className="hidden" onChange={(e) => void openFile(e)} />
        <Button variant="outline" className="h-12" disabled={busy} onClick={() => fileInput.current?.click()}>
          ファイルを選ぶ（.md）
        </Button>
      </div>

      {text.trim() && (
        <div role="status" className="grid gap-1">
          {records.length === 0 ? (
            <p>記録が見つかりませんでした。「## 」の見出しと「- 日付：」の行が残っているか、確かめてください。</p>
          ) : (
            <>
              <p className="font-bold">新しい記録 {added.length}件、すでにある記録 {existing}件</p>
              {existing > 0 && <p className="text-sm">すでにある記録は、いまの内容のまま変えません。</p>}
              {unreadable > 0 && <p className="text-sm">{unreadable}件は、日付や中身がなく読めませんでした。</p>}
            </>
          )}
        </div>
      )}

      {added.length > 0 && (
        <section>
          <h2 className="border-b border-print pb-1 text-sm font-bold">加える記録</h2>
          <ul className="divide-y">
            {added.map((r, i) => (
              <li key={r.id ?? i} className="py-3">
                <Row date={r.occurred_on} title={r.title ?? (r.memos.join('、') || r.answers[0].body)} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {missing.length > 0 && (
        <section>
          <div className="flex items-end justify-between gap-3 border-b border-print">
            <h2 className="pb-1 text-sm font-bold">取り込む内容にない記録</h2>
            <Button
              variant="ghost"
              className="px-0"
              disabled={busy}
              onClick={() => setChecked(removing.length === missing.length ? [] : missing.map((s) => s.id))}
            >
              {removing.length === missing.length ? 'すべて外す' : 'すべて選ぶ'}
            </Button>
          </div>
          <p className="mt-3 text-sm">消したいものだけに印を付けてください。印のない記録は残ります。</p>
          <ul className="divide-y">
            {missing.map((s) => (
              <li key={s.id}>
                <label className="flex min-h-11 items-center gap-3 py-3">
                  <Checkbox
                    className="size-5"
                    disabled={busy}
                    checked={checked.includes(s.id)}
                    onCheckedChange={(on) => setChecked((ids) => on ? [...ids, s.id] : ids.filter((id) => id !== s.id))}
                  />
                  <Row date={s.occurred_on} title={seedTitle(s)} />
                </label>
              </li>
            ))}
          </ul>
        </section>
      )}

      {removing.length > 0 ? (
        <AlertDialog>
          <AlertDialogTrigger asChild><Button size="lg" disabled={busy}>{action}</Button></AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{removing.length}件の記録を消しますか？</AlertDialogTitle>
              <AlertDialogDescription>
                消した記録は元に戻せません。自己PRの下書きは残ります。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>やめる</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={() => void run()}>{action}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        <Button size="lg" disabled={busy || added.length === 0} onClick={() => void run()}>{action}</Button>
      )}
    </>
  )
}

function Row({ date, title }: { date: string; title: string }) {
  return (
    <span className="grid min-w-0 gap-0.5">
      <span className="text-sm text-muted-foreground">{formatDate(date)}</span>
      <span className="line-clamp-2 break-words">{title}</span>
    </span>
  )
}
