import { get, set } from 'idb-keyval'
import type { AppState } from './types'
import { emptyState } from './types'

const STATE_KEY = 'browser-startpage:state:v1'

export async function loadState(): Promise<AppState> {
  const s = await get<AppState>(STATE_KEY)
  return s ?? emptyState()
}

export async function saveState(state: AppState): Promise<void> {
  await set(STATE_KEY, state)
}
