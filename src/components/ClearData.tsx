import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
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
import { demoData } from '@/data/localRepository'

export function ConfirmButton({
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

/** データを丸ごと入れ替えて、画面にも反映する */
export function useReplaceData() {
  const client = useQueryClient()
  return (change: () => void, message: string) => {
    change()
    // 無効化だけだと、消したはずのタネが再取得まで一瞬見えるので、キャッシュごと初期化する
    void client.resetQueries()
    toast.success(message)
  }
}

export function ClearDataButton() {
  const replace = useReplaceData()
  return (
    <ConfirmButton
      label="データを空にする"
      title="データを空にしますか？"
      description="サンプルも、自分で書いたタネと下書きも、すべて消えます。元には戻せません。"
      action="空にする"
      onConfirm={() => replace(demoData.clearAll, 'データを空にしました')}
    />
  )
}
