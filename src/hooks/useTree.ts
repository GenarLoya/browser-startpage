import { useCallback, useEffect, useState } from 'react'
import type { AppState, Bookmark, Folder, NodeId } from '../lib/types'
import { emptyState } from '../lib/types'
import { loadState, saveState } from '../lib/db'
import { uid } from '../lib/utils'

export function useTree() {
  const [state, setState] = useState<AppState>(emptyState)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    loadState().then((s) => {
      if (!cancelled) {
        setState(s)
        setLoaded(true)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!loaded) return
    saveState(state).catch((err) => {
      console.error('Failed to persist state', err)
    })
  }, [state, loaded])

  const addFolder = useCallback((parentId: NodeId | null, name: string) => {
    const folder: Folder = {
      id: uid(),
      parentId,
      name: name.trim() || 'New folder',
      createdAt: Date.now(),
    }
    setState((s) => ({ ...s, folders: [...s.folders, folder] }))
    return folder.id
  }, [])

  const renameFolder = useCallback((id: NodeId, name: string) => {
    setState((s) => ({
      ...s,
      folders: s.folders.map((f) => (f.id === id ? { ...f, name } : f)),
    }))
  }, [])

  const deleteFolder = useCallback((id: NodeId) => {
    setState((s) => {
      const toDelete = new Set<NodeId>([id])
      let changed = true
      while (changed) {
        changed = false
        for (const f of s.folders) {
          if (f.parentId !== null && toDelete.has(f.parentId) && !toDelete.has(f.id)) {
            toDelete.add(f.id)
            changed = true
          }
        }
      }
      const bookmarksToDelete = s.bookmarks.filter((b) => toDelete.has(b.parentId)).map((b) => b.id)
      return {
        folders: s.folders.filter((f) => !toDelete.has(f.id)),
        bookmarks: s.bookmarks.filter((b) => !bookmarksToDelete.includes(b.id)),
      }
    })
  }, [])

  const addBookmark = useCallback(
    (parentId: NodeId, partial: { name: string; url: string; notes?: string }) => {
      const now = Date.now()
      const bookmark: Bookmark = {
        id: uid(),
        parentId,
        name: partial.name.trim() || partial.url,
        url: partial.url.trim(),
        notes: partial.notes ?? '',
        createdAt: now,
        updatedAt: now,
      }
      setState((s) => ({ ...s, bookmarks: [...s.bookmarks, bookmark] }))
      return bookmark.id
    },
    []
  )

  const updateBookmark = useCallback(
    (id: NodeId, patch: Partial<Pick<Bookmark, 'name' | 'url' | 'notes' | 'parentId'>>) => {
      setState((s) => ({
        ...s,
        bookmarks: s.bookmarks.map((b) =>
          b.id === id ? { ...b, ...patch, updatedAt: Date.now() } : b
        ),
      }))
    },
    []
  )

  const deleteBookmark = useCallback((id: NodeId) => {
    setState((s) => ({
      ...s,
      bookmarks: s.bookmarks.filter((b) => b.id !== id),
    }))
  }, [])

  const descendantFolderIds = useCallback(
    (state: AppState, rootId: NodeId): Set<NodeId> => {
      const ids = new Set<NodeId>([rootId])
      let changed = true
      while (changed) {
        changed = false
        for (const f of state.folders) {
          if (f.parentId !== null && ids.has(f.parentId) && !ids.has(f.id)) {
            ids.add(f.id)
            changed = true
          }
        }
      }
      return ids
    },
    []
  )

  const moveBookmark = useCallback((bookmarkId: NodeId, newParentId: NodeId) => {
    setState((s) => {
      const bm = s.bookmarks.find((b) => b.id === bookmarkId)
      if (!bm) return s
      const folder = s.folders.find((f) => f.id === newParentId)
      if (!folder) return s
      return {
        ...s,
        bookmarks: s.bookmarks.map((b) =>
          b.id === bookmarkId ? { ...b, parentId: newParentId, updatedAt: Date.now() } : b
        ),
      }
    })
  }, [])

  const moveFolder = useCallback((folderId: NodeId, newParentId: NodeId | null) => {
    setState((s) => {
      const folder = s.folders.find((f) => f.id === folderId)
      if (!folder) return s
      const descendants = descendantFolderIds(s, folderId)
      if (newParentId !== null) {
        if (descendants.has(newParentId)) return s
        const target = s.folders.find((f) => f.id === newParentId)
        if (!target) return s
      }
      return {
        ...s,
        folders: s.folders.map((f) =>
          f.id === folderId ? { ...f, parentId: newParentId } : f
        ),
      }
    })
  }, [descendantFolderIds])

  const bulkDelete = useCallback(
    (ids: NodeId[]) => {
      if (ids.length === 0) return
      setState((s) => {
        const foldersToDelete = new Set<NodeId>()
        const bookmarksToDelete = new Set<NodeId>()
        for (const id of ids) {
          const folder = s.folders.find((f) => f.id === id)
          if (folder) {
            if (foldersToDelete.has(id)) continue
            foldersToDelete.add(id)
            const inner = new Set<NodeId>([id])
            let changed = true
            while (changed) {
              changed = false
              for (const f of s.folders) {
                if (f.parentId !== null && inner.has(f.parentId) && !inner.has(f.id)) {
                  inner.add(f.id)
                  foldersToDelete.add(f.id)
                  changed = true
                }
              }
            }
            for (const bm of s.bookmarks) {
              if (inner.has(bm.parentId)) bookmarksToDelete.add(bm.id)
            }
          } else {
            bookmarksToDelete.add(id)
          }
        }
        return {
          folders: s.folders.filter((f) => !foldersToDelete.has(f.id)),
          bookmarks: s.bookmarks.filter((b) => !bookmarksToDelete.has(b.id)),
        }
      })
    },
    []
  )

  return {
    state,
    loaded,
    addFolder,
    renameFolder,
    deleteFolder,
    addBookmark,
    updateBookmark,
    deleteBookmark,
    moveBookmark,
    moveFolder,
    bulkDelete,
  }
}
