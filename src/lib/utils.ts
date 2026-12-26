import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** 改行を除いた文字数。絵文字などのサロゲートペアも1字と数える */
export function countChars(text: string) {
  return [...text.replace(/\r?\n/g, '')].length
}
