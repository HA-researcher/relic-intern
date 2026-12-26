import { Link } from 'react-router'
import { Segments } from '@/components/Segments'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { missingStars } from '@/lib/stage'
import { PR_KIND_LABEL, STARS, STYLE_LABEL, type PrConditions, type Seed } from '@/types'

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
  options: { id: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium">{label}</p>
      <Segments
        label={label}
        value={value}
        options={options}
        onChange={onChange}
        className="w-full"
        itemClassName="h-11 flex-1"
      />
    </div>
  )
}

const optionsOf = <T extends string>(labels: Record<T, string>) =>
  (Object.entries(labels) as [T, string][]).map(([id, label]) => ({ id, label }))

const KINDS = optionsOf(PR_KIND_LABEL)
const STYLES = optionsOf(STYLE_LABEL)
const LENGTHS = [200, 300, 400, 600].map((n) => ({ id: String(n), label: `${n}字` }))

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
        options={KINDS}
        onChange={(kind) => onChange({ ...value, kind })}
      />
      <Choice
        label="文字数の上限"
        value={String(value.target_length)}
        options={LENGTHS}
        onChange={(n) => onChange({ ...value, target_length: Number(n) })}
      />
      <Choice
        label="文体"
        value={value.writing_style}
        options={STYLES}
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
