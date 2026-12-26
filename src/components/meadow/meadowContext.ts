import { createContext, useContext } from 'react'

/** 入力欄の文字を粒に変えて、そのタネの植物へ飛ばす */
export type Fly = (field: HTMLTextAreaElement, text: string, seedId: string) => void
export const MeadowContext = createContext<Fly>(() => {})
export const useFlyWords = () => useContext(MeadowContext)
