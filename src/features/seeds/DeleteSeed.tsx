import { Trash2 } from 'lucide-react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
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
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" disabled={disabled} className="text-destructive hover:text-destructive">
          <Trash2 aria-hidden />
          このタネを削除する
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>このタネを削除しますか？</AlertDialogTitle>
          <AlertDialogDescription className="break-words">
            「{title}」のメモ、文章、回答がすべて消え、元に戻せません。
            {used && 'このタネから作った下書きは残ります。'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>やめる</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onDelete}>削除する</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
