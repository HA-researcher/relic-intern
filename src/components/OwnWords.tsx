import type { ReactNode } from 'react'

/** 本人が書いた言葉。蛍光ペンで引いたような下地で、AI のつなぎの文と見分ける */
export function OwnWords({ children }: { children: ReactNode }) {
  return (
    <mark className="rounded-sm bg-accent box-decoration-clone px-1 py-0.5 font-note break-words text-accent-foreground">
      {children}
    </mark>
  )
}
