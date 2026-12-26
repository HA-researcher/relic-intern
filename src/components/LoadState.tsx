import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

export function Loading() {
  return (
    <div role="status" aria-label="読み込み中" className="grid gap-4">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-16" />
      <Skeleton className="h-40" />
    </div>
  )
}

export function LoadError({ message = '読み込めませんでした。', onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <div role="alert" className="grid justify-items-start gap-4">
      <p>{message}</p>
      <Button variant="outline" onClick={onRetry}>もう一度読み込む</Button>
    </div>
  )
}
