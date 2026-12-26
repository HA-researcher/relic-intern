import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { aiWriter } from '@/ai'
import { ChipItem } from '@/components/ChipItem'
import { LoadError, Loading } from '@/components/LoadState'
import { OwnWords } from '@/components/OwnWords'
import { Plant } from '@/components/Plant'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { ToggleGroup } from '@/components/ui/toggle-group'
import { useCreatePrDraft, usePrDrafts, useSeeds } from '@/data/hooks'
import { readComposer, saveComposer } from '@/features/today/composer'
import { track } from '@/lib/analytics'
import { formatDate } from '@/lib/date'
import { missingStars, seedTitle, stageOf } from '@/lib/stage'
import { cn, countChars } from '@/lib/utils'
import type { PrDraft, Seed } from '@/types'
import { ConditionFields, StarGap, type EditableConditions } from './parts'

const MAX_SEEDS = 3
/** 強みを決めずに、すべてのタネから選ぶ */
const ANY = '*'

/** 強みの候補。タネの多い順 */
function countStrengths(seeds: Seed[]) {
  const counts = new Map<string, number>()
  for (const tag of seeds.flatMap((s) => [...new Set(s.tags)])) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1])
}

export function PrNewPage() {
  const seeds = useSeeds()
  const drafts = usePrDrafts()
  if (seeds.isError || drafts.isError)
    return <LoadError onRetry={() => { void seeds.refetch(); void drafts.refetch() }} />
  if (!seeds.data || !drafts.data) return <Loading />
  if (seeds.data.length === 0)
    return (
      <div className="mt-10 grid justify-items-center gap-4 text-center">
        <Plant stage="seed" className="size-20" />
        <h1 className="text-xl font-bold">まずはタネを1つ残しましょう</h1>
        <p className="text-muted-foreground">自己PRは、あなたが書いた言葉から作ります。</p>
        <Button asChild size="lg"><Link to="/">今日の1問に答える</Link></Button>
      </div>
    )
  return <PrForm seeds={seeds.data} drafts={drafts.data} />
}

function PrForm({ seeds, drafts }: { seeds: Seed[]; drafts: PrDraft[] }) {
  const navigate = useNavigate()
  const createDraft = useCreatePrDraft()
  const [generating, setGenerating] = useState(false)
  // 条件も、タネの詳細で答えを足して戻ったときのために残す
  const [conditions, setValue] = useState<EditableConditions>(() => readComposer().pr ?? {
    kind: 'self_pr', target_length: 400, target_company: null, writing_style: 'desu',
  })
  const setConditions = (next: EditableConditions) => {
    setValue(next)
    saveComposer({ pr: next })
  }

  // 選択は URL にも写し、タネの詳細で答えを足して戻っても残るようにする。
  // URL の更新は遅れて届くので、続けて押しても選択が消えないよう、画面では state のほうを使う
  const [params, setParams] = useSearchParams()
  const [choice, setChoice] = useState({ strength: params.get('strength'), ids: params.getAll('seed') })
  const selected = [...new Set(choice.ids)]
    .flatMap((id) => seeds.find((s) => s.id === id) ?? [])
    .slice(0, MAX_SEEDS)
  const strength = choice.strength ?? (selected.length > 0 ? (selected[0].tags[0] ?? ANY) : null)
  const select = (nextStrength: string, ids: string[]) => {
    setChoice({ strength: nextStrength, ids })
    setParams([['strength', nextStrength], ...ids.map((id) => ['seed', id] as [string, string])], {
      replace: true,
      preventScrollReset: true,
    })
  }

  const fits = (seed: Seed, s: string | null) => s === ANY || (s !== null && seed.tags.includes(s))
  const candidates = seeds
    .filter((s) => fits(s, strength) || selected.includes(s))
    .sort((a, b) => missingStars(a).length - missingStars(b).length)
  const wordCount = selected.flatMap((s) => s.answers).reduce((sum, a) => sum + countChars(a.body), 0)

  const generate = async () => {
    setGenerating(true)
    try {
      const all = {
        ...conditions,
        target_company: conditions.target_company?.trim() || null,
        strength: strength === ANY ? null : strength,
      }
      const sections = await aiWriter.writePr(selected, all, 0)
      const draft = await createDraft.mutateAsync({ ...all, sections, seed_ids: selected.map((s) => s.id) })
      saveComposer({ pr: undefined })
      track('draft_created', { kind: all.kind, target_length: all.target_length })
      navigate(`/pr/${draft.id}`, { replace: true })
    } catch {
      toast.error('下書きを作れませんでした。もう一度お試しください。')
      setGenerating(false)
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold">下書きを作る</h1>
      <p className="mt-2 text-muted-foreground">あなたの言葉はそのまま引用し、つなぎの言葉だけを足します。</p>

      <Step title="伝えたい強みに○">
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={2}
          aria-label="伝えたい強み"
          value={strength ?? ''}
          onValueChange={(v) => v && select(v, selected.filter((s) => fits(s, v)).map((s) => s.id))}
          className="w-full flex-wrap"
        >
          {[...countStrengths(seeds), [ANY, seeds.length] as const].map(([tag, count]) => (
            <ChipItem
              key={tag}
              value={tag}
            >
              <span className="truncate">{tag === ANY ? '決めずに選ぶ' : tag}</span>
              <span className="text-xs">{count}件</span>
            </ChipItem>
          ))}
        </ToggleGroup>
      </Step>

      {strength !== null && (
        <>
          <Step title="使うタネを選ぶ" note={`${selected.length} / ${MAX_SEEDS}件`}>
            <p className="mb-3 text-sm text-muted-foreground">
              3件まで選べます。最初に選んだタネが、文章の中心になります。
            </p>
            <ul className="divide-y border-y">
              {candidates.map((seed) => {
                const order = selected.indexOf(seed)
                return (
                  <SeedOption
                    key={seed.id}
                    seed={seed}
                    drafts={drafts}
                    checked={order >= 0}
                    main={order === 0 && selected.length > 1}
                    disabled={order < 0 && selected.length >= MAX_SEEDS}
                    onChange={(checked) =>
                      select(strength, (checked ? [...selected, seed] : selected.filter((s) => s !== seed)).map((s) => s.id))}
                  />
                )
              })}
            </ul>
          </Step>

          <Step title="条件を決める">
            <ConditionFields value={conditions} onChange={setConditions} />
            {wordCount > conditions.target_length && (
              <p className="mt-4 text-sm text-muted-foreground">
                選んだタネの言葉は合わせて{wordCount}字あります。{conditions.target_length}字に入りきらない分は、下書きから外れます。
              </p>
            )}
          </Step>

          <Button
            size="lg"
            disabled={selected.length === 0 || generating}
            onClick={generate}
            className="sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] mt-8 w-full disabled:bg-secondary disabled:text-secondary-foreground disabled:opacity-100 md:bottom-6"
          >
            {generating ? '下書きを作っています…' : selected.length === 0 ? 'タネを1件以上選んでください' : '下書きを作る'}
          </Button>
        </>
      )}
    </>
  )
}

function Step({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        {note && <p aria-live="polite" className="text-sm text-muted-foreground">{note}</p>}
      </div>
      {children}
    </section>
  )
}

function SeedOption({ seed, drafts, checked, main, disabled, onChange }: {
  seed: Seed
  drafts: PrDraft[]
  checked: boolean
  main: boolean
  disabled: boolean
  onChange: (checked: boolean) => void
}) {
  // 本人の言葉をそのまま見せる。回答がまだなければメモを出す
  const words = (seed.answers.find((a) => a.star === 'action') ?? seed.answers[0])?.body ?? seed.memos.join('、')
  return (
    <li className="py-4">
      <label className={cn('flex cursor-pointer items-start gap-3', disabled && 'cursor-not-allowed opacity-60')}>
        <Checkbox
          checked={checked}
          disabled={disabled}
          onCheckedChange={(v) => onChange(v === true)}
          className="mt-0.5 size-6"
        />
        <span className="grid min-w-0 flex-1 gap-1">
          <span className="font-bold break-words">{seedTitle(seed)}</span>
          <span className="leading-loose"><OwnWords>{words}</OwnWords></span>
          <span className="text-sm text-muted-foreground">
            {formatDate(seed.occurred_on)}
            {main && <span className="ml-2 font-bold text-foreground">文章の中心</span>}
          </span>
        </span>
        <Plant stage={stageOf(seed, drafts)} id={seed.id} />
      </label>
      <div className="pl-9"><StarGap seed={seed} /></div>
    </li>
  )
}
