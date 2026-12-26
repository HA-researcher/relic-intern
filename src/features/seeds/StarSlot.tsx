import { useEffect, useId, useRef, useState } from 'react'
import { toast } from 'sonner'
import { OwnWords } from '@/components/OwnWords'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useCreateAnswer, useUpdateAnswer } from '@/data/hooks'
import { readComposer, saveStar } from '@/features/today/composer'
import { track } from '@/lib/analytics'
import { journalToday } from '@/lib/date'
import type { Answer, STARS } from '@/types'

interface Props {
  seedId: string
  star: (typeof STARS)[number]
  /** まだ答えていなければ undefined */
  answer?: Answer
}

/** STAR の1枠。空いていればその場で答えられ、答えてあれば直せる */
export function StarSlot({ seedId, star, answer }: Props) {
  const key = answer?.id ?? `${seedId}-${star.id}`
  const [draft, setText] = useState<string | null>(() => readComposer().stars?.[key] ?? null)
  // 前の書きかけを開いただけのときは、入力欄へ勝手に移動しない
  const [opened, setOpened] = useState(false)
  const setDraft = (body: string | null) => {
    setText(body)
    saveStar(key, body)
  }
  const create = useCreateAnswer()
  const update = useUpdateAnswer()
  const saving = create.isPending || update.isPending
  const editing = draft !== null
  const question = answer?.question ?? star.hint
  const id = useId()

  // 入力欄を閉じたら、開いたボタンへフォーカスを戻す
  const openButton = useRef<HTMLButtonElement>(null)
  const wasEditing = useRef(false)
  useEffect(() => {
    if (wasEditing.current && !editing) openButton.current?.focus({ preventScroll: true })
    wasEditing.current = editing
  }, [editing])

  // 本人の言葉なので、前後の空白も含めて入力されたまま保存する
  const save = async (body: string) => {
    try {
      if (answer) await update.mutateAsync({ id: answer.id, body })
      else {
        await create.mutateAsync({ seed_id: seedId, star: star.id, question, body, answered_on: journalToday() })
        track('answer_saved', { deepening: true })
      }
      setDraft(null)
      toast.success('回答を残しました')
    } catch {
      toast.error('保存できませんでした。もう一度お試しください')
    }
  }

  return (
    <div className="py-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h3 className="font-bold">{star.label}</h3>
        {!editing && (
          <Button
            ref={openButton}
            variant={answer ? 'ghost' : 'outline'}
            className={answer && '-mr-5'}
            aria-label={`${star.label}${answer ? 'の回答を直す' : 'に答える'}`}
            onClick={() => {
              setOpened(true)
              setDraft(answer?.body ?? '')
            }}
          >
            {answer ? '直す' : '答える'}
          </Button>
        )}
      </div>
      <p id={id} className="text-sm text-muted-foreground">{question}</p>
      {editing ? (
        <form
          className="mt-3 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (draft.trim() && !saving) save(draft)
          }}
        >
          <Textarea
            autoFocus={opened}
            aria-label={`${star.label}の回答`}
            aria-describedby={id}
            placeholder="話すときの言葉のままで大丈夫です"
            className="ruled min-h-20 rounded-none border-0 px-1 py-0 font-note text-xl font-semibold"
            value={draft}
            disabled={saving}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" disabled={saving} onClick={() => setDraft(null)}>やめる</Button>
            <Button type="submit" variant="secondary" disabled={!draft.trim() || saving}>{saving ? '保存中…' : '保存する'}</Button>
          </div>
        </form>
      ) : (
        answer && (
          <p className="mt-2 text-lg leading-loose break-words whitespace-pre-wrap">
            <OwnWords>{answer.body}</OwnWords>
          </p>
        )
      )}
    </div>
  )
}
