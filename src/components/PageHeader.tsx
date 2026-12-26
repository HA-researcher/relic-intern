import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

/** 1つ上の画面へ戻るリンクの付いた見出し。children は、見出しの下の説明 */
export function PageHeader({ back, title, children }: {
  back: { to: string; label: string }
  title: string
  children: ReactNode
}) {
  return (
    <header>
      <Button asChild variant="ghost" className="-ml-4 text-muted-foreground">
        <Link to={back.to}>
          <ArrowLeft aria-hidden />
          {back.label}
        </Link>
      </Button>
      <h1 className="mt-2 text-2xl font-bold">{title}</h1>
      {children}
    </header>
  )
}
