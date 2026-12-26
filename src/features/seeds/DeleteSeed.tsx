import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/button'

interface Props {
  title: string
  /** 下書きに使われているか */
  used: boolean
  disabled: boolean
  onDelete: () => void
}

export function DeleteSeed({ title, used, disabled, onDelete }: Props) {
  return (
    <ConfirmDialog
      title="このタネを削除しますか？"
      description={<>「{title}」のメモ、文章、回答がすべて消え、元に戻せません。{used && 'このタネから作った下書きは残ります。'}</>}
      action="削除する"
      onConfirm={onDelete}
    >
      <Button variant="ghost" disabled={disabled} className="text-destructive hover:text-destructive">
        このタネを削除する
      </Button>
    </ConfirmDialog>
  )
}
