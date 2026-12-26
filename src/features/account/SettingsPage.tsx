import { ChevronRight } from 'lucide-react'
import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { useAuth } from '@/app/auth'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { MODES, setMode, useMode, type Mode } from '@/lib/mode'
import { Segments } from '@/components/Segments'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useResetData } from '@/data/hooks'
import { analyticsAllowed, analyticsAvailable, setAnalyticsAllowed } from '@/lib/analytics'
import { setBgm, useBgm } from '@/lib/bgm'
import { journalToday } from '@/lib/date'
import { setScene, useScene, type Season } from '@/lib/scene'
import { getTheme, setTheme, type Theme } from '@/lib/theme'
import { SEASON_THEMES } from '@/lib/visualThemes'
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

/** 設定の中の、横いっぱいに並べた切り替え */
const WIDE = { className: 'w-full', itemClassName: 'h-12 flex-1' }

const THEMES: { id: Theme; label: string }[] = [
  { id: 'dark', label: '夜' },
  { id: 'light', label: '昼' },
]

function ModeSection() {
  const mode = useMode()
  return (
    <Section title="使い方のモード">
      <Segments
        label="使い方のモード"
        value={mode}
        options={MODES.map(({ id, label }) => ({ id, label }))}
        onChange={(v) => setMode(v as Mode)}
        {...WIDE}
      />
      <p className="text-sm text-muted-foreground">
        {MODES.find((m) => m.id === mode)?.description}。記録はどちらのモードでも共通です。
      </p>
    </Section>
  )
}

function ThemeSection() {
  const [theme, setCurrent] = useState(getTheme)
  const change = (next: Theme) => {
    setTheme(next)
    setCurrent(next)
  }
  return (
    <Section title="画面の明るさ">
      <Segments label="画面の明るさ" value={theme} options={THEMES} onChange={change} {...WIDE} />
    </Section>
  )
}

const SEASON_OPTIONS = [
  { id: 'now', label: '今の季節', className: 'flex-[2]' },
  ...SEASON_THEMES.map((t) => ({ id: String(t.season), label: t.label })),
]

function SceneSection() {
  const { season, bugs } = useScene()
  return (
    <Section title="花畑">
      <Segments
        label="花畑の季節"
        value={season === null ? 'now' : String(season)}
        options={SEASON_OPTIONS}
        onChange={(v) => setScene({ season: v === 'now' ? null : (Number(v) as Season) })}
        {...WIDE}
      />
      <Label className="flex min-h-11 items-center gap-3 text-base font-normal">
        <Checkbox checked={bugs} onCheckedChange={(on) => setScene({ bugs: on === true })} />
        ちょうちょと蛍を出す
      </Label>
    </Section>
  )
}

const BGM = [
  { id: 'on', label: '流す' },
  { id: 'off', label: '流さない' },
] as const

function BgmSection() {
  const on = useBgm()
  const change = (next: 'on' | 'off') => {
    setBgm(next === 'on').catch(() => toast.error('音楽を読み込めませんでした。もう一度お試しください。'))
  }
  return (
    <Section title="音楽">
      <Segments label="音楽" value={on ? 'on' : 'off'} options={BGM} onChange={change} {...WIDE} />
      <p className="text-sm text-muted-foreground">曲：融合奏</p>
    </Section>
  )
}

function DataSection() {
  const { restoreSamples, clearAll } = useResetData()
  const run = (reset: () => void, message: string) => {
    reset()
    toast.success(message)
  }
  return (
    <Section title="データの保存場所">
      <p className="text-sm text-muted-foreground">タネと下書きは、このブラウザの中だけに保存されています。</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <ConfirmDialog
          title="サンプルデータに戻しますか？"
          description="自分で書いたタネと下書きは消えて、サンプルに置き換わります。元には戻せません。"
          action="サンプルに戻す"
          onConfirm={() => run(restoreSamples, 'サンプルデータに戻しました')}
        >
          <Button variant="outline" className="h-12">サンプルデータに戻す</Button>
        </ConfirmDialog>
        <ConfirmDialog
          title="データを空にしますか？"
          description="すべてのタネと下書きが消えます。元には戻せません。"
          action="空にする"
          onConfirm={() => run(clearAll, 'データを空にしました')}
        >
          <Button variant="outline" className="h-12">データを空にする</Button>
        </ConfirmDialog>
      </div>
    </Section>
  )
}

const ANALYTICS = [
  { id: 'on', label: '送る' },
  { id: 'off', label: '送らない' },
] as const

function AnalyticsSection() {
  const [allowed, setAllowed] = useState(analyticsAllowed)
  const change = (next: 'on' | 'off') => {
    setAnalyticsAllowed(next === 'on')
    setAllowed(next === 'on')
  }
  return (
    <Section title="使われ方の計測">
      <p className="text-sm leading-relaxed">
        アプリを良くするため、開いた画面と、保存や書き出しなどの操作を Google アナリティクスに送ります。書いた内容、検索した言葉、名前、メールアドレスは送りません。
      </p>
      <Segments label="使われ方の計測" value={allowed ? 'on' : 'off'} options={ANALYTICS} onChange={change} {...WIDE} />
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
      <ModeSection />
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
