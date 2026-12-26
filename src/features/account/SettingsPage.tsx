import { useQueryClient } from '@tanstack/react-query'
import { ChevronRight } from 'lucide-react'
import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { useAuth } from '@/app/auth'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { demoData } from '@/data/localRepository'
import { analyticsAllowed, analyticsAvailable, setAnalyticsAllowed } from '@/lib/analytics'
import { journalToday } from '@/lib/date'
import { SEASONS } from '@/components/meadow/palette'
import { setScene, useScene } from '@/lib/scene'
import { setBgm, useBgm } from '@/lib/bgm'
import { getTheme, setTheme, type Theme } from '@/lib/theme'
import { ignoreComposingEnter } from './ignoreComposingEnter'
import { BETA, formatPassUntil, isPassActive } from './pass'

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="grid gap-4 py-6">
      <h2 id={id} className="font-bold">{title}</h2>
      {children}
    </section>
  )
}

function ProfileSection() {
  const { profile, updateProfile } = useAuth()
  const saved = profile?.display_name ?? ''
  const [name, setName] = useState(saved)

  const save = async (e: FormEvent) => {
    e.preventDefault()
    // 空欄なら、新規登録で空欄にしたときと同じ名前にする
    const next = name.trim() || 'ゲスト'
    await updateProfile({ display_name: next })
    setName(next)
    toast.success('表示名を保存しました')
  }

  return (
    <Section title="プロフィール">
      <form onSubmit={save} onKeyDown={ignoreComposingEnter} className="grid gap-2">
        <Label htmlFor="display-name">表示名</Label>
        <div className="flex gap-2">
          <Input
            id="display-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="nickname"
          />
          <Button type="submit" variant="secondary" className="h-12" disabled={name === saved}>
            保存
          </Button>
        </div>
      </form>
    </Section>
  )
}

function ThemeSection() {
  const [theme, setCurrent] = useState(getTheme)
  const change = (value: string) => {
    // 選択中のものをもう一度押すと空文字が来る
    if (!value) return
    setTheme(value as Theme)
    setCurrent(value as Theme)
  }
  return (
    <Section title="画面の明るさ">
      <ToggleGroup
        type="single"
        variant="outline"
        value={theme}
        onValueChange={change}
        aria-label="画面の明るさ"
        className="w-full"
      >
        <ToggleGroupItem value="dark" className="h-12 flex-1">
          夜
        </ToggleGroupItem>
        <ToggleGroupItem value="light" className="h-12 flex-1">
          昼
        </ToggleGroupItem>
      </ToggleGroup>
    </Section>
  )
}

function SceneSection() {
  const { season, bugs } = useScene()
  const change = (value: string) => {
    if (value) setScene({ season: value === 'now' ? null : (Number(value) as 0 | 1 | 2 | 3) })
  }
  return (
    <Section title="花畑">
      <ToggleGroup
        type="single"
        variant="outline"
        value={season === null ? 'now' : String(season)}
        onValueChange={change}
        aria-label="花畑の季節"
        className="w-full"
      >
        <ToggleGroupItem value="now" className="h-12 flex-[2]">今の季節</ToggleGroupItem>
        {SEASONS.map((name, i) => (
          <ToggleGroupItem key={name} value={String(i)} className="h-12 flex-1">{name}</ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Label className="flex min-h-11 items-center gap-3 text-base font-normal">
        <Checkbox checked={bugs} onCheckedChange={(on) => setScene({ bugs: on === true })} />
        ちょうちょと蛍を出す
      </Label>
    </Section>
  )
}

function BgmSection() {
  const on = useBgm()
  const change = (value: string) => {
    if (value) setBgm(value === 'on').catch(() => toast.error('音楽を読み込めませんでした。もう一度お試しください。'))
  }
  return (
    <Section title="音楽">
      <ToggleGroup
        type="single"
        variant="outline"
        value={on ? 'on' : 'off'}
        onValueChange={change}
        aria-label="音楽"
        className="w-full"
      >
        <ToggleGroupItem value="on" className="h-12 flex-1">流す</ToggleGroupItem>
        <ToggleGroupItem value="off" className="h-12 flex-1">流さない</ToggleGroupItem>
      </ToggleGroup>
      <p className="text-sm text-muted-foreground">曲：融合奏</p>
    </Section>
  )
}

function ConfirmButton({
  label,
  title,
  description,
  action,
  onConfirm,
}: {
  label: string
  title: string
  description: string
  action: string
  onConfirm: () => void
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="h-12">{label}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>やめる</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>{action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function DataSection() {
  const client = useQueryClient()
  const run = (change: () => void, message: string) => {
    change()
    // 無効化だけだと、消したはずのタネが再取得まで一瞬見えるので、キャッシュごと初期化する
    void client.resetQueries()
    toast.success(message)
  }
  return (
    <Section title="データの保存場所">
      <p className="text-sm text-muted-foreground">タネと下書きは、このブラウザの中だけに保存されています。</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <ConfirmButton
          label="サンプルデータに戻す"
          title="サンプルデータに戻しますか？"
          description="自分で書いたタネと下書きは消えて、サンプルに置き換わります。元には戻せません。"
          action="サンプルに戻す"
          onConfirm={() => run(demoData.restoreSamples, 'サンプルデータに戻しました')}
        />
        <ConfirmButton
          label="データを空にする"
          title="データを空にしますか？"
          description="すべてのタネと下書きが消えます。元には戻せません。"
          action="空にする"
          onConfirm={() => run(demoData.clearAll, 'データを空にしました')}
        />
      </div>
    </Section>
  )
}

function AnalyticsSection() {
  const [allowed, setAllowed] = useState(analyticsAllowed)
  const change = (value: string) => {
    if (!value) return
    setAnalyticsAllowed(value === 'on')
    setAllowed(value === 'on')
  }
  return (
    <Section title="使われ方の計測">
      <p className="text-sm leading-relaxed">
        アプリを良くするため、開いた画面と、保存や書き出しなどの操作を Google アナリティクスに送ります。書いた内容、検索した言葉、名前、メールアドレスは送りません。
      </p>
      <ToggleGroup
        type="single"
        variant="outline"
        value={allowed ? 'on' : 'off'}
        onValueChange={change}
        aria-label="使われ方の計測"
        className="w-full"
      >
        <ToggleGroupItem value="on" className="h-12 flex-1">送る</ToggleGroupItem>
        <ToggleGroupItem value="off" className="h-12 flex-1">送らない</ToggleGroupItem>
      </ToggleGroup>
    </Section>
  )
}

function TransferSection() {
  return (
    <Section title="記録の整理と引き継ぎ">
      <div className="grid gap-3 sm:grid-cols-2">
        <Button asChild variant="outline" className="h-12"><Link to="/export">記録を書き出す</Link></Button>
        <Button asChild variant="outline" className="h-12"><Link to="/import">記録を取り込む</Link></Button>
      </div>
    </Section>
  )
}

export function SettingsPage() {
  const { profile, signOut } = useAuth()
  const passUntil = profile?.pass_until ?? null
  return (
    <div className="divide-y">
      <h1 className="pb-4 text-2xl font-bold">設定</h1>
      <ProfileSection />
      <ThemeSection />
      <SceneSection />
      <BgmSection />
      <Link
        to="/pass"
        className="flex min-h-16 items-center justify-between gap-4 py-6 outline-none hover:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <span>
          <span className="block font-bold">{BETA ? 'ベータ版' : '1か月パス'}</span>
          <span className="mt-1 block text-sm text-muted-foreground">
            {BETA ? 'すべての機能を無料で使えます' : isPassActive(passUntil, journalToday()) ? `${formatPassUntil(passUntil)}まで有効` : '記録は無料で使えます'}
          </span>
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
      </Link>
      <TransferSection />
      <Section title="使い方">
        <Button asChild variant="outline" className="h-12"><Link to="/" state={{ guide: true }}>使い方をもう一度見る</Link></Button>
      </Section>
      {analyticsAvailable && <AnalyticsSection />}
      <DataSection />
      <div className="grid gap-2 pt-6">
        <Button variant="outline" className="h-12" onClick={() => void signOut()}>
          ログアウト
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          タネと下書きは残ります。{BETA ? '表示名' : '表示名とパス'}は消えます。
        </p>
        <Button asChild variant="ghost"><Link to="/privacy">プライバシーポリシー</Link></Button>
      </div>
    </div>
  )
}
