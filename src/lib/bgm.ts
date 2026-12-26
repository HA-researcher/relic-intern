import { useSyncExternalStore } from 'react'
import url from '@/assets/bgm.mp3'
import { readJson, STORAGE_KEYS, writeJson } from './storage'

/**
 * 曲は1周 LOOP 秒。bgm.mp3 には、その前後に0.5秒ずつ、曲の終わりと始まりを重ねて入れてある。
 * MP3 は先頭にわずかな無音が付くことがあるため、ファイルの端ではなく、内側の1周分を繰り返して継ぎ目をなくす
 */
const LOOP = 1840696 / 44100
const LOOP_START = 0.25
const VOLUME = 0.3
const FADE = 0.4

/** 急に音が出ないよう、初期値はオフ */
let on = readJson<boolean>(STORAGE_KEYS.bgm) === true
const listeners = new Set<() => void>()

let ctx: AudioContext | undefined
let gain: GainNode | undefined
let loading: Promise<void> | undefined
let pausing: ReturnType<typeof setTimeout> | undefined

async function load(ctx: AudioContext, out: GainNode) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`BGM: ${res.status}`)
  const source = ctx.createBufferSource()
  source.buffer = await ctx.decodeAudioData(await res.arrayBuffer())
  source.loop = true
  source.loopStart = LOOP_START
  source.loopEnd = LOOP_START + LOOP
  source.connect(out)
  source.start(0, LOOP_START)
}

function fadeTo(value: number) {
  if (ctx && gain) gain.gain.setTargetAtTime(value, ctx.currentTime, FADE / 4)
}

/** ブラウザは操作の中でしか音を出させないので、最初の await より前に resume を呼ぶ */
async function play() {
  clearTimeout(pausing)
  if (!ctx || !gain) {
    ctx = new AudioContext()
    gain = ctx.createGain()
    gain.gain.value = 0
    gain.connect(ctx.destination)
  }
  // 許可が出るまで終わらないことがあるので、待たない
  if (ctx.state !== 'running') void ctx.resume().catch(() => {})
  fadeTo(VOLUME)
  loading ??= load(ctx, gain).catch((e: unknown) => {
    // 次に試したときに、読み込み直す
    loading = undefined
    throw e
  })
  await loading
}

function pause() {
  fadeTo(0)
  clearTimeout(pausing)
  pausing = setTimeout(() => void ctx?.suspend(), FADE * 1000)
}

/** 読み込めなかったときは、オフに戻して例外を投げる */
export async function setBgm(next: boolean) {
  on = next
  writeJson(STORAGE_KEYS.bgm, next)
  listeners.forEach((f) => f())
  if (!next) return pause()
  try {
    await play()
  } catch (e) {
    if (on) await setBgm(false)
    throw e
  }
}

export const useBgm = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => on,
  )

/** 前にオンにしていた人には、次に開いて最初に画面を操作したときから流す。別のタブやアプリに移ったら止める */
export function startBgm() {
  const wake = () => {
    if (on && ctx?.state !== 'running') play().catch(() => {})
  }
  addEventListener('click', wake)
  addEventListener('keydown', wake)
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) void ctx.suspend()
    else wake()
  })
}
