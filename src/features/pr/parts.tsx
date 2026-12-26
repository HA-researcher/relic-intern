import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { missingStars } from '@/lib/stage'
import { PR_KIND_LABEL, STARS, STYLE_LABEL, type PrConditions, type Seed } from '@/types'

export function Loading() {
  return (
    <div role="status" aria-label="読み込み中" className="grid gap-4">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-32 rounded-2xl" />
      <Skeleton className="h-32 rounded-2xl" />
    </div>
  )
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="grid justify-items-start gap-4">
      <p>読み込めませんでした。</p>
      <Button variant="outline" onClick={onRetry}>もう一度読み込む</Button>
    </div>
  )
}

/** 本人の言葉。蛍光ペンで引いたような下地で、つなぎの文と見分ける */
export function OwnWords({ children }: { children: string }) {
  return (
    <mark className="rounded-sm bg-accent box-decoration-clone px-1 py-0.5 font-note break-words text-accent-foreground">
      {children}
    </mark>
  )
}

/** 足りない STAR を示して、タネの詳細へ案内する */
export function StarGap({ seed }: { seed: Seed }) {
  const missing = missingStars(seed)
  if (missing.length === 0) return null
  const labels = STARS.filter((s) => missing.includes(s.id)).map((s) => s.label)
  return (
    <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-sm">
      <p className="text-muted-foreground">まだ空いているところ: {labels.join('、')}</p>
      <Link
        to={`/seeds/${seed.id}`}
        className="inline-flex min-h-11 items-center rounded-md font-medium underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        答えを足す
      </Link>
    </div>
  )
}

function Choice<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T
  options: [T, ReactNode][]
  onChange: (value: T) => void
}) {
  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium">{label}</p>
      <ToggleGroup
        type="single"
        variant="outline"
        aria-label={label}
        value={value}
        // 選択中のものをもう一度押すと空になるので、無視する
        onValueChange={(v) => v && onChange(v as T)}
        className="w-full"
      >
        {options.map(([id, text]) => (
          <ToggleGroupItem
            key={id}
            value={id}
            className="h-11 flex-1 shadow-none data-[state=on]:font-bold"
          >
            {text}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

const LENGTHS = [200, 300, 400, 600]

export type EditableConditions = Omit<PrConditions, 'strength'>

/** 下書きの条件。新しく作るときと、作り直すときに使う */
export function ConditionFields<T extends EditableConditions>({ value, onChange }: {
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div className="grid gap-5">
      <Choice
        label="種類"
        value={value.kind}
        options={Object.entries(PR_KIND_LABEL) as [T['kind'], string][]}
        onChange={(kind) => onChange({ ...value, kind })}
      />
      <Choice
        label="文字数の上限"
        value={String(value.target_length)}
        options={LENGTHS.map((n) => [String(n), `${n}字`])}
        onChange={(n) => onChange({ ...value, target_length: Number(n) })}
      />
      <Choice
        label="文体"
        value={value.writing_style}
        options={Object.entries(STYLE_LABEL) as [T['writing_style'], string][]}
        onChange={(writing_style) => onChange({ ...value, writing_style })}
      />
      <div className="grid gap-2">
        <Label htmlFor="target-company">応募先の企業や職種（なくても作れます）</Label>
        <Input
          id="target-company"
          value={value.target_company ?? ''}
          maxLength={40}
          className="scroll-mb-44"
          placeholder="例: 食品メーカーの営業職"
          onChange={(e) => onChange({ ...value, target_company: e.target.value || null })}
        />
      </div>
    </div>
  )
}
