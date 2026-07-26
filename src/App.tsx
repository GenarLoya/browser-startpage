import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { Plus } from 'lucide-react'
import { Omnibox } from './components/Omnibox'
import { CommandPalette } from './components/CommandPalette'
import { FolderTree } from './components/FolderTree'
import { BookmarkGrid } from './components/BookmarkGrid'
import { BookmarkEditor } from './components/BookmarkEditor'
import { BookmarkPanel } from './components/BookmarkPanel'
import { BrandEditor } from './components/BrandEditor'
import { Clock } from './components/Clock'
import { Button } from './components/ui/button'
import { useTree } from './hooks/useTree'
import { useDarkMode } from './hooks/useDarkMode'
import { useBrand } from './hooks/useBrand'
import { findBookmark, findFolder, searchLocal } from './lib/tree'
import type { Bookmark, NodeId } from './lib/types'

const DROP_ROOT = 'drop:root'

function App() {
  const tree = useTree()
  const { theme, toggle } = useDarkMode()
  const { brand, updateBrand, resetBrand } = useBrand()
  const [openBookmarkId, setOpenBookmarkId] = useState<string | null>(null)
  const [selectedFolderId, setSelectedFolderId] = useState<NodeId | null>(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [brandEditorOpen, setBrandEditorOpen] = useState(false)
  const [activeDragId, setActiveDragId] = useState<string | null>(null)

  const editorBookmark: Bookmark | null = useMemo(
    () => (openBookmarkId ? findBookmark(tree.state, openBookmarkId) : null),
    [openBookmarkId, tree.state]
  )

  const selectedFolder = useMemo(() => {
    if (selectedFolderId === null) return null
    return findFolder(tree.state, selectedFolderId)
  }, [selectedFolderId, tree.state])

  useEffect(() => {
    if (openBookmarkId && !editorBookmark) setOpenBookmarkId(null)
  }, [openBookmarkId, editorBookmark])

  const handleLocalSearch = useCallback((q: string) => searchLocal(tree.state, q), [tree.state])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const inField =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
        return
      }
      if (e.key === '/' && !inField) {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  )

  const handleDragStart = (e: DragStartEvent) => {
    setActiveDragId(String(e.active.id))
  }

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveDragId(null)
    const { active, over } = e
    if (!over) return
    const activeId = String(active.id)
    const overId = String(over.id)
    if (activeId === overId) return

    const [activeKind, activeUuid] = activeId.split(':')
    if (!activeKind || !activeUuid) return

    if (overId === DROP_ROOT) {
      if (activeKind === 'bookmark') tree.moveBookmark(activeUuid, ensureRoot())
      else if (activeKind === 'folder') tree.moveFolder(activeUuid, null)
      return
    }

    const [overKind, overUuid] = overId.split(':')
    if (overKind !== 'folder' || !overUuid) return
    if (activeKind === 'bookmark') tree.moveBookmark(activeUuid, overUuid)
    else if (activeKind === 'folder') tree.moveFolder(activeUuid, overUuid)
  }

  const ensureRoot = (): NodeId => {
    const root = tree.state.folders.find((f) => f.parentId === null)
    if (root) return root.id
    return tree.addFolder(null, 'Bookmarks')
  }

  const dragOverlay = useMemo(() => {
    if (!activeDragId) return null
    const [kind, uuid] = activeDragId.split(':')
    if (kind === 'bookmark') {
      const bm = findBookmark(tree.state, uuid)
      if (!bm) return null
      return (
        <div className="rounded-lg border bg-card p-3 shadow-2xl ring-2 ring-primary">
          <div className="font-medium text-sm">{bm.name}</div>
        </div>
      )
    }
    if (kind === 'folder') {
      const f = findFolder(tree.state, uuid)
      if (!f) return null
      return (
        <div className="rounded-md border bg-card px-2 py-1.5 shadow-2xl ring-2 ring-primary">
          <div className="text-sm font-medium">{f.name}</div>
        </div>
      )
    }
    return null
  }, [activeDragId, tree.state])

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="h-screen overflow-hidden bg-background text-foreground flex flex-col">
        <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex w-full items-center gap-4 py-3">
            <button
              type="button"
              onClick={() => setBrandEditorOpen(true)}
              className="group flex items-center gap-2 shrink-0 pl-4 rounded-md pr-2 -ml-2 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-colors"
              aria-label="Edit brand"
            >
              {brand.logoUrl ? (
                <img
                  src={brand.logoUrl}
                  alt=""
                  className="size-6 rounded object-cover bg-primary"
                />
              ) : (
                <span className="inline-block size-6 rounded bg-primary text-primary-foreground grid place-items-center text-xs font-bold">
                  {brand.icon}
                </span>
              )}
              <span className="font-semibold hidden sm:inline">{brand.label}</span>
            </button>
            <div className="flex-1 min-w-0 max-w-2xl">
              <Omnibox onClick={() => setPaletteOpen(true)} />
            </div>
          </div>
        </header>
        <main className="flex-1 min-h-0 w-full py-4">
          <div className="flex w-full gap-4 px-4 h-full">
            <aside className="w-[240px] shrink-0 md:sticky md:top-[64px] md:flex md:flex-col md:h-full md:min-h-0 md:overflow-hidden">
              <div className="md:shrink-0 mb-2 flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">
                  Folders
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="New folder"
                  onClick={() => tree.addFolder(null, 'New folder')}
                >
                  <Plus className="size-4" />
                </Button>
              </div>
              <div className="md:flex-1 md:min-h-0 md:overflow-y-auto md:overflow-x-hidden">
                <FolderTree
                  state={tree.state}
                  selectedFolderId={selectedFolderId}
                  onSelectFolder={setSelectedFolderId}
                  onAddFolder={tree.addFolder}
                  onAddBookmark={tree.addBookmark}
                  onRenameFolder={tree.renameFolder}
                  onDeleteFolder={tree.deleteFolder}
                  onOpenBookmark={(id) => setOpenBookmarkId(id)}
                  rootDropId={DROP_ROOT}
                  activeDragId={activeDragId}
                />
              </div>
            </aside>
            <div className="flex-1 min-w-0 flex flex-col">
              <Clock />
              {openBookmarkId && editorBookmark ? (
                <div className="flex-1 min-h-0 rounded-lg border overflow-hidden">
                  <BookmarkPanel
                    bookmark={editorBookmark}
                    onChange={tree.updateBookmark}
                    onDelete={tree.deleteBookmark}
                    onClose={() => setOpenBookmarkId(null)}
                  />
                </div>
              ) : (
                <BookmarkGrid
                  state={tree.state}
                  selectedFolderId={selectedFolderId}
                  selectedFolder={
                    selectedFolder
                      ? { id: selectedFolder.id, name: selectedFolder.name }
                      : null
                  }
                  onSelectFolder={setSelectedFolderId}
                  onOpenBookmark={(id) => setOpenBookmarkId(id)}
                  onCreateNew={() => setCreateModalOpen(true)}
                  theme={theme}
                  onToggleTheme={toggle}
                />
              )}
            </div>
          </div>
        </main>
        <DragOverlay dropAnimation={null}>{dragOverlay}</DragOverlay>
        <CommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          onLocalSearch={handleLocalSearch}
          onOpenBookmark={(id) => setOpenBookmarkId(id)}
          onSelectFolder={(id) => setSelectedFolderId(id)}
          onOpenUrl={(url) => window.open(url, '_blank', 'noopener,noreferrer')}
        />
        <BookmarkEditor
          open={createModalOpen}
          onOpenChange={setCreateModalOpen}
          defaultFolderId={selectedFolderId}
          folders={tree.state.folders}
          onCreate={tree.addBookmark}
        />
        <BrandEditor
          open={brandEditorOpen}
          onOpenChange={setBrandEditorOpen}
          brand={brand}
          onSave={updateBrand}
          onReset={resetBrand}
        />
      </div>
    </DndContext>
  )
}

export default App
