import { X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useCreateSeed } from '@/data/hooks'
import { formatDate, journalToday } from '@/lib/date'
import { ASPECTS, type Aspect } from '@/types'
import { hasMemoDraft, readComposer, saveComposer, type MemoDraft } from './composer'
import { Actions, Screen } from './parts'
import { mergeWords, splitWords } from './words'

export function MemoPage() {
  const navigate = useNavigate()
  const createSeed = useCreateSeed()
  const today = journalToday()
  const [draft, setDraft] = useState<MemoDraft>(() => {
    const saved = readComposer().memo
    return saved && (saved.date === today || hasMemoDraft(saved))
      ? saved
      : { date: today, words: [], input: '', aspects: [] }
  })
  const [checked, setChecked] = useState(false)
  const [saving, setSaving] = useState(false)

  const update = (patch: Partial<MemoDraft>) => {
    const next = { ...draft, ...patch }
    setDraft(next)
    saveComposer({ memo: next })
  }
  const type = (text: string, composing = false) => {
    // 日本語の変換中は区切らない。確定したときに区切る
    if (composing) return update({ input: text })
    const { words, rest } = splitWords(text)
    update({ words: mergeWords(draft.words, words), input: rest })
  }

  // 追加し忘れた入力中の言葉も、いっしょに残す
  const allWords = mergeWords(draft.words, splitWords(`${draft.input}\n`).words)
  const noWords = checked && allWords.length === 0
  const noAspects = checked && draft.aspects.length === 0

  async function save(next: 'review' | 'planted') {
    setChecked(true)
    if (!allWords.length) return document.getElementById('memo-input')?.focus()
    if (!draft.aspects.length) return document.getElementById(`aspect-${ASPECTS[0].id}`)?.focus()
    setSaving(true)
    try {
      const seed = await createSeed.mutateAsync({ occurred_on: draft.date, memos: allWords, aspects: draft.aspects })
      saveComposer({ memo: undefined })
      void navigate(`/seeds/${seed.id}/${next}`, { replace: true })
    } catch {
      setSaving(false)
      toast.error('保存できませんでした。書いたメモは残っています。')
    }
  }

  return (
    <Screen>
      <p className="text-sm text-muted-foreground">
        {formatDate(draft.date)}{draft.date !== today && 'の書きかけ'}
      </p>
      <h1 className="mt-1 text-2xl font-bold">単語でメモする</h1>

      <Label htmlFor="memo-input" className="mt-6 text-base">どんなことがあった？</Label>
      <p id="memo-hint" className="mt-1 text-sm text-muted-foreground">「、」か改行で区切れます。</p>
      {draft.words.length > 0 && (
        <ul aria-label="追加した単語" className="mt-3 flex flex-wrap gap-2">
          {draft.words.map((word) => (
            <li key={word} className="flex max-w-full items-center rounded-3xl bg-accent pl-4 font-note text-accent-foreground">
              <span className="min-w-0 py-2 break-words">{word}</span>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full"
                aria-label={`「${word}」を消す`}
                disabled={saving}
                onClick={() => update({ words: draft.words.filter((w) => w !== word) })}
              >
                <X aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex items-end gap-2">
        <Textarea
          id="memo-input"
          rows={1}
          className="min-h-12 bg-card py-2.5 font-note"
          placeholder="カフェバイト、新人に教えた"
          aria-describedby={noWords ? 'memo-hint memo-error' : 'memo-hint'}
          aria-invalid={noWords}
          value={draft.input}
          disabled={saving}
          onChange={(e) => type(e.target.value, (e.nativeEvent as InputEvent).isComposing)}
          onCompositionEnd={(e) => type(e.currentTarget.value)}
        />
        <Button
          variant="secondary"
          className="h-12"
          disabled={!draft.input.trim() || saving}
          onClick={() => type(`${draft.input}\n`)}
        >
          追加
        </Button>
      </div>
      {noWords && <p id="memo-error" role="alert" className="mt-2 text-sm text-destructive">単語を1つ以上書いてください。</p>}

      <h2 id="aspects" className="mt-8 font-bold">どんな経験だった？</h2>
      <p className="mt-1 text-sm text-muted-foreground">1つ以上選んでください。</p>
      <ToggleGroup
        type="multiple"
        variant="outline"
        spacing={2}
        aria-labelledby="aspects"
        className="mt-3 w-full flex-wrap"
        disabled={saving}
        value={draft.aspects}
        onValueChange={(v) => update({ aspects: v as Aspect[] })}
      >
        {ASPECTS.map(({ id, label }) => (
          <ToggleGroupItem
            key={id}
            id={`aspect-${id}`}
            value={id}
            className="h-11 rounded-full px-4 shadow-none data-[state=on]:border-foreground data-[state=on]:bg-secondary data-[state=on]:font-bold data-[state=on]:text-secondary-foreground"
          >
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {noAspects && <p role="alert" className="mt-2 text-sm text-destructive">近いものを1つ以上選んでください。</p>}

      <Actions>
        <Button size="lg" disabled={saving} onClick={() => void save('review')}>文章にする</Button>
        <Button variant="ghost" disabled={saving} onClick={() => void save('planted')}>メモだけ残して寝る</Button>
      </Actions>
    </Screen>
  )
}
