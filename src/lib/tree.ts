import type { AppState, FlatNode, NodeId } from './types'

export function flattenTree(state: AppState, rootId: NodeId | null = null): FlatNode[] {
  const out: FlatNode[] = []
  const walk = (parent: NodeId | null, depth: number) => {
    const folders = state.folders
      .filter((f) => f.parentId === parent)
      .sort((a, b) => a.name.localeCompare(b.name))
    for (const folder of folders) {
      out.push({ kind: 'folder', node: folder, depth })
      walk(folder.id, depth + 1)
    }
    const bookmarks = state.bookmarks
      .filter((b) => b.parentId === parent)
      .sort((a, b) => a.name.localeCompare(b.name))
    for (const bookmark of bookmarks) {
      out.push({ kind: 'bookmark', node: bookmark, depth })
    }
  }
  walk(rootId, 0)
  return out
}

export function findBookmark(state: AppState, id: NodeId) {
  return state.bookmarks.find((b) => b.id === id) ?? null
}

export function findFolder(state: AppState, id: NodeId) {
  return state.folders.find((f) => f.id === id) ?? null
}

export function pathTo(state: AppState, id: NodeId): string[] {
  const out: string[] = []
  let cursor: NodeId | null = id
  while (cursor) {
    const folder = state.folders.find((f) => f.id === cursor)
    if (!folder) {
      const bookmark = state.bookmarks.find((b) => b.id === cursor)
      if (bookmark) cursor = bookmark.parentId
      break
    }
    out.unshift(folder.name)
    cursor = folder.parentId
  }
  return out
}

export function searchLocal(state: AppState, query: string, limit = 8) {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const matches: { kind: 'bookmark' | 'folder'; node: any; score: number }[] = []
  for (const folder of state.folders) {
    if (folder.name.toLowerCase().includes(q)) {
      matches.push({ kind: 'folder', node: folder, score: folder.name.toLowerCase() === q ? 3 : 2 })
    }
  }
  for (const bookmark of state.bookmarks) {
    const nameHit = bookmark.name.toLowerCase().includes(q)
    const urlHit = bookmark.url.toLowerCase().includes(q)
    const notesHit = bookmark.notes.toLowerCase().includes(q)
    if (nameHit || urlHit || notesHit) {
      let score = 0
      if (bookmark.name.toLowerCase() === q) score += 3
      else if (nameHit) score += 2
      if (urlHit) score += 1
      if (notesHit) score += 0.5
      matches.push({ kind: 'bookmark', node: bookmark, score })
    }
  }
  return matches.sort((a, b) => b.score - a.score).slice(0, limit)
}
