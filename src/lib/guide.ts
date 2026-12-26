import { readJson, STORAGE_KEYS, writeJson } from './storage'

/** 使い方の案内を、最後まで見たか、とばしたか */
export const isGuideSeen = () => readJson<boolean>(STORAGE_KEYS.guide) === true
export const markGuideSeen = () => writeJson(STORAGE_KEYS.guide, true)
