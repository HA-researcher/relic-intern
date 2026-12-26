import type { ReactNode } from 'react'

/** 本人が書いた言葉。鉛筆の字に蛍光ペンを引いて、AI のつなぎの文と見分ける */
export function OwnWords({ children }: { children: ReactNode }) {
  return <mark className="marker box-decoration-clone font-note font-semibold break-words text-foreground">{children}</mark>
}
