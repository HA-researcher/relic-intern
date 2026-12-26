/** 読点と改行で単語に区切る。最後の1つはまだ入力中なので rest に残す */
export function splitWords(text: string) {
  const parts = text.split(/[、\r\n]/)
  const rest = parts.pop() ?? ''
  return { words: parts.map((w) => w.trim()).filter(Boolean), rest }
}

export const mergeWords = (current: string[], added: string[]) => [...new Set([...current, ...added])]

/** 回答から作ったタネの見出しに使う、最初の一文の抜き出し。言い換えはしない */
export function excerpt(body: string, max = 24) {
  const first = body.trim().split(/[。！？!?\r\n]/).find((s) => s.trim())?.trim() ?? body.trim()
  const chars = [...first]
  return chars.length > max ? `${chars.slice(0, max).join('')}…` : first
}
