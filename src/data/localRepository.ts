import { journalToday } from '@/lib/date'
import { composerKey, dbKey, notifySample } from '@/lib/sample'
import { readJson, STORAGE_KEYS, writeJson } from '@/lib/storage'
import type { Answer, PrDraft, Seed } from '@/types'
import type { Repository } from './repository'
import { createSampleData } from './sampleData'

/** 中間テーブルの on delete cascade に相当 */
function removeSeed(db: Db, id: string) {
  db.seeds = db.seeds.filter((s) => s.id !== id)
  for (const d of db.prDrafts) d.seed_ids = d.seed_ids.filter((s) => s !== id)
}

/** モック用。ブラウザの localStorage に保存する */
interface Db {
  seeds: Seed[]
  prDrafts: PrDraft[]
}

export const DEMO_USER_ID = 'demo-user'

function load(): Db {
  // はじめての人の花畑は空。最初の1輪を、自分の言葉で咲かせる
  return readJson<Db>(dbKey()) ?? { seeds: [], prDrafts: [] }
}

function change<T>(fn: (db: Db) => T): T {
  const db = load()
  const result = fn(db)
  writeJson(dbKey(), db)
  return result
}

function patchRow<T extends { id: string; updated_at: string }>(rows: T[], id: string, patch: Partial<T>): T {
  const i = rows.findIndex((r) => r.id === id)
  if (i < 0) throw new Error('データが見つかりません')
  rows[i] = { ...rows[i], ...patch, updated_at: new Date().toISOString() }
  return rows[i]
}

const newRow = () => {
  const now = new Date().toISOString()
  return { id: crypto.randomUUID(), user_id: DEMO_USER_ID, created_at: now, updated_at: now }
}

export const localRepository: Repository = {
  async listSeeds() {
    return load().seeds.sort(
      (a, b) => b.occurred_on.localeCompare(a.occurred_on) || b.created_at.localeCompare(a.created_at),
    )
  },
  async createSeed(input) {
    return change((db) => {
      const seed: Seed = {
        title: null, body: null, tags: [], ...input, ...newRow(), answers: [],
      }
      db.seeds.push(seed)
      return seed
    })
  },
  async updateSeed(id, patch) {
    return change((db) => patchRow<Seed>(db.seeds, id, patch))
  },
  async deleteSeed(id) {
    change((db) => removeSeed(db, id))
  },
  async importSeeds(records, deleteIds) {
    change((db) => {
      for (const id of deleteIds) removeSeed(db, id)
      const now = Date.now()
      records.forEach(({ id, answers, ...input }, i) => {
        if (id && db.seeds.some((s) => s.id === id)) return
        // 書き出しは新しい順なので、同じ日のタネの並びが保たれるように1ミリ秒ずつ古くする
        const created_at = new Date(now - i).toISOString()
        const seed = { ...newRow(), created_at, ...(id && { id }) }
        db.seeds.push({
          ...input,
          ...seed,
          answers: answers.map((a) => ({ ...a, ...newRow(), created_at, seed_id: seed.id })),
        })
      })
    })
  },
  async createAnswer(input) {
    return change((db) => {
      const seed = db.seeds.find((s) => s.id === input.seed_id)
      if (!seed) throw new Error('データが見つかりません')
      const answer: Answer = { ...input, ...newRow() }
      seed.answers.push(answer)
      return answer
    })
  },
  async updateAnswer(id, body) {
    return change((db) => {
      const seed = db.seeds.find((s) => s.answers.some((a) => a.id === id))
      return patchRow<Answer>(seed?.answers ?? [], id, { body })
    })
  },
  async deleteAnswer(id) {
    change((db) => {
      for (const s of db.seeds) s.answers = s.answers.filter((a) => a.id !== id)
    })
  },
  async listPrDrafts() {
    return load().prDrafts.sort((a, b) => b.created_at.localeCompare(a.created_at))
  },
  async createPrDraft(input) {
    return change((db) => {
      const draft: PrDraft = { ...input, ...newRow() }
      db.prDrafts.push(draft)
      return draft
    })
  },
  async updatePrDraft(id, patch) {
    return change((db) => patchRow<PrDraft>(db.prDrafts, id, patch))
  },
  async deletePrDraft(id) {
    change((db) => {
      db.prDrafts = db.prDrafts.filter((d) => d.id !== id)
    })
  },
}

/** 設定と見本の画面から、hooks を通して呼ぶ */
export const demoData = {
  /** 書きかけの入力も一緒に消す */
  clearAll() {
    writeJson(dbKey(), { seeds: [], prDrafts: [] })
    localStorage.removeItem(composerKey())
  },
  openSample() {
    writeJson(STORAGE_KEYS.sampleDb, createSampleData(DEMO_USER_ID, journalToday()))
    notifySample()
  },
  closeSample() {
    localStorage.removeItem(STORAGE_KEYS.sampleDb)
    localStorage.removeItem(STORAGE_KEYS.sampleComposer)
    notifySample()
  },
}
