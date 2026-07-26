import { useState } from 'react'
import { useDraggable } from '@dnd-kit/core'
import { Filter, Moon, Plus, Sun } from 'lucide-react'
import type { AppState, Bookmark, NodeId } from '../lib/types'
import { pathTo } from '../lib/tree'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { cn } from '../lib/utils'

type BookmarkGridProps = {
  state: AppState
  selectedFolderId: NodeId | null
  selectedFolder: { id: NodeId; name: string } | null
  onSelectFolder: (id: NodeId | null) => void
  onOpenBookmark: (id: NodeId) => void
  onCreateNew: () => void
  theme: 'light' | 'dark' | 'system'
  onToggleTheme: () => void
}

export function BookmarkGrid({
  state,
  selectedFolderId,
  selectedFolder,
  onSelectFolder,
  onOpenBookmark,
  onCreateNew,
  theme,
  onToggleTheme,
}: BookmarkGridProps) {
  const [filter, setFilter] = useState('')

  const bookmarks: Bookmark[] = (
    selectedFolderId === null
      ? state.bookmarks
      : collectDescendants(state, selectedFolderId)
  ).filter((b) => {
    if (!filter.trim()) return true
    const q = filter.toLowerCase()
    return (
      b.name.toLowerCase().includes(q) ||
      b.url.toLowerCase().includes(q) ||
      b.notes.toLowerCase().includes(q)
    )
  })

  const crumbs =
    selectedFolderId !== null && selectedFolder
      ? pathTo(state, selectedFolderId)
      : []

  return (
    <section className="flex-1 min-w-0 min-h-0 flex flex-col">
      <header className="shrink-0 flex items-center gap-2 pb-4 border-b">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            {crumbs.length === 0 ? (
              <span>All bookmarks</span>
            ) : (
              crumbs.map((c, i) => (
                <span key={i} className="inline-flex items-center gap-1">
                  {i > 0 && <span>/</span>}
                  <button
                    type="button"
                    onClick={() => onSelectFolder(null)}
                    className="hover:underline"
                  >
                    {c}
                  </button>
                </span>
              ))
            )}
          </div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold truncate">
              {selectedFolderId === null
                ? 'All bookmarks'
                : selectedFolder?.name ?? 'Folder'}
            </h1>
            {selectedFolderId !== null && selectedFolder && (
              <FolderMenu
                onRename={() => {
                  const name = window.prompt('Rename folder', selectedFolder.name)
                  if (name?.trim()) {
                    onSelectFolder(selectedFolder.id)
                  }
                }}
                onDelete={() => {
                  if (window.confirm(`Delete "${selectedFolder.name}" and everything inside?`)) {
                    onSelectFolder(null)
                  }
                }}
              />
            )}
            <span className="text-sm text-muted-foreground">
              {bookmarks.length} bookmark{bookmarks.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>
        <div className="relative w-64">
          <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter…"
            className="pl-8"
          />
        </div>
        <Button size="sm" onClick={onCreateNew}>
          <Plus className="size-4" /> Bookmark
        </Button>
        <Button size="icon-sm" variant="ghost" onClick={onToggleTheme} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </Button>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto pt-4">
        {bookmarks.length === 0 ? (
          <EmptyState
            hasFilter={!!filter.trim()}
            onCreate={onCreateNew}
          />
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {bookmarks
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((bm) => (
              <DraggableBookmarkCard
                key={bm.id}
                bookmark={bm}
                onOpen={() => onOpenBookmark(bm.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

function collectDescendants(state: AppState, rootId: NodeId): Bookmark[] {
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
  return state.bookmarks.filter((b) => ids.has(b.parentId))
}

function DraggableBookmarkCard({
  bookmark,
  onOpen,
}: {
  bookmark: Bookmark
  onOpen: () => void
}) {
  const draggableId = `bookmark:${bookmark.id}`
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: draggableId,
  })
  const [hostname, faviconSrc] = (() => {
    try {
      const u = new URL(bookmark.url)
      const host = u.hostname.replace(/^www\./, '')
      return [host, `https://www.google.com/s2/favicons?domain=${host}&sz=64`]
    } catch {
      return [bookmark.url, '']
    }
  })()
  const hasNotes = bookmark.notes.trim().length > 0
  return (
    <li ref={setNodeRef} className={cn(isDragging && 'opacity-40')}>
      <button
        type="button"
        onClick={onOpen}
        className="group w-full text-left rounded-lg border bg-card text-card-foreground p-4 transition-colors hover:bg-accent/40 hover:border-primary/50 cursor-grab active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <div className="flex items-center gap-2 min-w-0">
          {faviconSrc ? (
            <img
              src={faviconSrc}
              alt=""
              className="size-4 rounded shrink-0"
              loading="lazy"
              onError={(e) => {
                ;(e.currentTarget as HTMLImageElement).style.display = 'none'
              }}
            />
          ) : (
            <div className="size-4 rounded bg-muted shrink-0" />
          )}
          <span className="font-medium truncate">{bookmark.name}</span>
          {hasNotes && (
            <span
              title="Has notes"
              className="text-xs text-muted-foreground ml-auto shrink-0"
            >
              ●
            </span>
          )}
        </div>
        <div className="mt-1 text-xs text-muted-foreground truncate">{hostname}</div>
        {hasNotes && (
          <p className="mt-2 text-xs text-muted-foreground line-clamp-2 whitespace-pre-wrap">
            {bookmark.notes.trim().split('\n').slice(0, 2).join('\n')}
          </p>
        )}
      </button>
    </li>
  )
}

function EmptyState({
  hasFilter,
  onCreate,
}: {
  hasFilter: boolean
  onCreate: () => void
}) {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center py-16 max-w-sm">
        <p className="text-muted-foreground">
          {hasFilter
            ? 'No bookmarks match your filter.'
            : 'No bookmarks in this folder yet.'}
        </p>
        {!hasFilter && (
          <Button onClick={onCreate} className="mt-4">
            <Plus className="size-4" /> Add bookmark
          </Button>
        )}
      </div>
    </div>
  )
}

function FolderMenu({ onRename, onDelete }: { onRename: () => void; onDelete: () => void }) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label="Folder actions" />
        }
      >
        <span className="text-xs">⋯</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-36 p-1">
        <button
          type="button"
          onClick={onRename}
          className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-muted"
        >
          Rename
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-muted text-destructive"
        >
          Delete
        </button>
      </PopoverContent>
    </Popover>
  )
}
