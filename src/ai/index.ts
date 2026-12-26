import { nextQuestion } from './mock/nextQuestion'
import { reflect } from './mock/reflect'
import { writePr } from './mock/writePr'
import type { AiWriter } from './writer'

/** 本物の AI に接続するときはここを差し替える */
export const aiWriter: AiWriter = { nextQuestion, reflect, writePr }
