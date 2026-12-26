import type { ReactNode } from 'react'

/** 本人が書いた言葉。蛍光ペンで引いたように、淡い下地で示す */
export function OwnWords({ children }: { children: ReactNode }) {
  return <span className="rounded-sm bg-accent box-decoration-clone px-1 py-0.5 font-note">{children}</span>
}
