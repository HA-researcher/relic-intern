export const STORAGE_KEYS = {
  db: 'tanenote:db',
  sampleDb: 'tanenote:sample-db',
  sampleComposer: 'tanenote:sample-composer',
  session: 'tanenote:session',
  theme: 'tanenote:theme',
  analytics: 'tanenote:analytics',
  composer: 'tanenote:composer',
  scene: 'tanenote:scene',
  guide: 'tanenote:guide',
  bgm: 'tanenote:bgm',
  mode: 'tanenote:mode',
} as const

export function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value))
}
