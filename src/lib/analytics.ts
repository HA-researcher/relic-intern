import { isSample } from './sample'
import { readJson, STORAGE_KEYS, writeJson } from './storage'

/**
 * Google アナリティクス（GA4）。VITE_GA_ID を設定した環境でだけ動く。
 * 約束: 日記の中身、検索語、タネの ID、名前、メールアドレスは送らない。
 * 送るのは、画面の種類と、下の Events にある操作だけ。
 */
const GA_ID: string | undefined = import.meta.env.VITE_GA_ID

interface Events {
  sign_up: undefined
  login: undefined
  memo_saved: undefined
  answer_saved: { deepening: boolean }
  draft_created: { kind: string; target_length: number }
  /** 決済のないデモなので、GA の purchase（売上）は使わない */
  pass_started_demo: undefined
  records_exported: { purpose: string; method: string }
  records_imported: { added: number; removed: number }
}

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

export const analyticsAvailable = !!GA_ID
export const analyticsAllowed = () => readJson<boolean>(STORAGE_KEYS.analytics) !== false

/** gtag.js は、配列ではなく arguments そのものを受け取る決まり */
function gtag(..._args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer?.push(arguments)
}

const CAMPAIGN = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']

/** どの動画から来たかだけを残し、検索語（?q=）などほかの値は落とす */
export function campaignOf(search: string) {
  const all = new URLSearchParams(search)
  const kept = new URLSearchParams()
  for (const key of CAMPAIGN) {
    const value = all.get(key)
    if (value) kept.set(key, value)
  }
  const query = kept.toString()
  return query && `?${query}`
}

/** 自分のサイト内の URL には検索語が入ることがあるので、ほかのサイトから来たときのドメインだけを送る */
export function safeReferrer(referrer: string, origin: string) {
  if (!referrer) return ''
  try {
    const from = new URL(referrer).origin
    return from === origin ? '' : `${from}/`
  } catch {
    return ''
  }
}

let started = false
// ログイン画面へ移ると URL から消えるので、開いた時点のものを取っておく
let campaign = typeof location === 'undefined' ? '' : campaignOf(location.search)

function start() {
  if (started || !GA_ID) return
  started = true
  window.dataLayer = window.dataLayer ?? []
  gtag('js', new Date())
  gtag('set', { page_location: location.origin, page_referrer: safeReferrer(document.referrer, location.origin) })
  gtag('config', GA_ID, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.append(script)
}

const active = () => analyticsAvailable && analyticsAllowed()

/** pattern は '/seeds/:id' のような画面の種類。実際の ID は渡さない */
export function trackPage(pattern: string) {
  if (!active()) return
  start()
  gtag('set', { page_location: `${location.origin}${pattern}${campaign}` })
  gtag('event', 'page_view')
  campaign = ''
}

export function track<K extends keyof Events>(name: K, ...[params]: Events[K] extends undefined ? [] : [Events[K]]) {
  // 見本での操作は、本人の記録として数えない
  if (!active() || isSample()) return
  start()
  gtag('event', name, params ?? {})
}

export function setAnalyticsAllowed(allowed: boolean) {
  writeJson(STORAGE_KEYS.analytics, allowed)
  // 読み込み済みの gtag.js も、この値を見て送信を止める
  if (GA_ID) Object.assign(window, { [`ga-disable-${GA_ID}`]: !allowed })
}
