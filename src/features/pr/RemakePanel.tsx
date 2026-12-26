import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { aiWriter } from '@/ai'
import { Button } from '@/components/ui/button'
import { useUpdatePrDraft } from '@/data/hooks'
import type { PrConditions, PrDraft, Seed } from '@/types'
import { ConditionFields } from './parts'
import { joinSections } from './quotes'

/** 条件を変えて、同じタネから下書きを作り直す */
export function RemakePanel({ draft, seeds, onClose }: { draft: PrDraft; seeds: Seed[]; onClose: () => void }) {
  const update = useUpdatePrDraft()
  const attempt = useRef(0)
  const [busy, setBusy] = useState(false)
  const [conditions, setConditions] = useState<PrConditions>({
    kind: draft.kind,
    target_length: draft.target_length,
    strength: draft.strength,
    target_company: draft.target_company,
    writing_style: draft.writing_style,
  })

  const remake = async () => {
    setBusy(true)
    try {
      const next = { ...conditions, target_company: conditions.target_company?.trim() || null }
      const before = joinSections(draft.sections)
      let sections = await aiWriter.writePr(seeds, next, ++attempt.current)
      // 何回目の作り直しかは保存していないので、いまと同じ文章になったらもう一度だけ作る
      if (joinSections(sections) === before) sections = await aiWriter.writePr(seeds, next, ++attempt.current)
      await update.mutateAsync({ id: draft.id, patch: { ...next, sections } })
      toast.success('下書きを作り直しました')
      onClose()
      window.scrollTo({ top: 0 })
    } catch {
      toast.error('作り直せませんでした。いまの下書きはそのまま残っています。')
      setBusy(false)
    }
  }

  return (
    <section className="mt-6 grid gap-5 border border-print p-4">
      <div>
        <h2 className="text-lg font-bold">条件を決めて作り直す</h2>
        <p className="mt-1 text-sm text-muted-foreground">いまの文章は、直したところも含めて新しい文章に置きかわります。</p>
      </div>
      <ConditionFields value={conditions} onChange={setConditions} />
      <div className="grid gap-3">
        <Button size="lg" disabled={busy} onClick={remake}>{busy ? '作り直しています…' : 'この条件で作り直す'}</Button>
        <Button variant="ghost" disabled={busy} onClick={onClose}>やめる</Button>
      </div>
    </section>
  )
}
