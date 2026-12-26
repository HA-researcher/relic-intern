import { localRepository } from './localRepository'
import type { Repository } from './repository'

/** Supabase 接続時はここを supabaseRepository に差し替える */
export const repository: Repository = localRepository
