export type NodeId = string

export type Folder = {
  id: NodeId
  parentId: NodeId | null
  name: string
  createdAt: number
}

export type Bookmark = {
  id: NodeId
  parentId: NodeId
  name: string
  url: string
  notes: string
  createdAt: number
  updatedAt: number
}

export type AppState = {
  folders: Folder[]
  bookmarks: Bookmark[]
}

export const emptyState = (): AppState => ({ folders: [], bookmarks: [] })

export type FlatNode =
  | { kind: 'folder'; node: Folder; depth: number }
  | { kind: 'bookmark'; node: Bookmark; depth: number }
