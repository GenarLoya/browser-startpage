import { useEffect, useState } from 'react'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import {
  ChevronRight,
  FileText,
  Folder as FolderIcon,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger, Input } from './ui'
import { Button } from './ui/button'
import type { AppState, Bookmark, Folder, NodeId } from '../lib/types'
import { cn } from '../lib/utils'

type TreeProps = {
  state: AppState
  selectedFolderId: NodeId | null
  onSelectFolder: (id: NodeId | null) => void
  onAddFolder: (parentId: NodeId | null, name: string) => NodeId
  onAddBookmark: (parentId: NodeId, partial: { name: string; url: string; notes?: string }) => NodeId
  onRenameFolder: (id: NodeId, name: string) => void
  onDeleteFolder: (id: NodeId) => void
  onOpenBookmark: (id: NodeId) => void
  rootDropId: string
  activeDragId: string | null
}

export function FolderTree(props: TreeProps) {
  const roots = props.state.folders.filter((f) => f.parentId === null)
  if (roots.length === 0 && props.state.bookmarks.length === 0) {
    return <EmptyState onAddRoot={() => props.onAddFolder(null, 'Bookmarks')} />
  }
  return (
    <nav className="space-y-1 text-sm">
      <RootDropZone
        dropId={props.rootDropId}
        activeDragId={props.activeDragId}
        count={props.state.bookmarks.length}
        selected={props.selectedFolderId === null}
        onClick={() => props.onSelectFolder(null)}
        icon={<FolderIcon className="size-4" />}
      />
      {roots
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((root) => (
          <FolderNode
            key={root.id}
            folder={root}
            depth={0}
            {...props}
          />
        ))}
    </nav>
  )
}

function EmptyState({ onAddRoot }: { onAddRoot: () => void }) {
  return (
    <div className="text-center py-8 text-sm">
      <p className="text-muted-foreground">No folders yet.</p>
      <Button variant="link" size="sm" onClick={onAddRoot} className="mt-2">
        <Plus className="size-4" /> Create your first folder
      </Button>
    </div>
  )
}

function RootDropZone({
  dropId,
  activeDragId,
  count,
  selected,
  onClick,
  icon,
}: {
  dropId: string
  activeDragId: string | null
  count: number
  selected: boolean
  onClick: () => void
  icon: React.ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id: dropId })
  const dragging = activeDragId !== null
  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-left',
        selected
          ? 'bg-accent text-accent-foreground'
          : 'hover:bg-muted/60',
        dragging && isOver && 'ring-2 ring-primary bg-primary/10'
      )}
    >
      <span className="text-muted-foreground shrink-0">{icon}</span>
      <span className="truncate flex-1">All bookmarks</span>
      <span className="text-xs text-muted-foreground">{count}</span>
    </button>
  )
}

type FolderNodeProps = Omit<TreeProps, 'rootDropId' | 'activeDragId'> & {
  folder: Folder
  depth: number
  rootDropId: string
  activeDragId: string | null
}

function FolderNode({
  folder,
  depth,
  state,
  selectedFolderId,
  onSelectFolder,
  onAddFolder,
  onAddBookmark,
  onRenameFolder,
  onDeleteFolder,
  onOpenBookmark,
  rootDropId,
  activeDragId,
}: FolderNodeProps) {
  const [open, setOpen] = useState(true)
  const [renaming, setRenaming] = useState(false)
  const [draftName, setDraftName] = useState(folder.name)

  useEffect(() => {
    setDraftName(folder.name)
  }, [folder.name])

  const childFolders = state.folders.filter((f) => f.parentId === folder.id)
  const childBookmarks = state.bookmarks.filter((b) => b.parentId === folder.id)
  const descendantCount = (() => {
    const ids = new Set<NodeId>([folder.id])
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
    return ids.size + state.bookmarks.filter((b) => ids.has(b.parentId)).length - 1
  })()

  const isSelected = selectedFolderId === folder.id

  const draggableId = `folder:${folder.id}`
  const droppableId = `folder:${folder.id}`
  const { attributes, listeners, setNodeRef: dragRef, isDragging } = useDraggable({ id: draggableId })
  const { setNodeRef: dropRef, isOver } = useDroppable({ id: droppableId })

  const dragging = activeDragId !== null
  const droppingOnSelf = activeDragId === draggableId
  const showDropHighlight =
    dragging && isOver && !droppingOnSelf && activeDragId !== droppableId

  return (
    <div>
      <div
        className={cn(
          'group flex items-center gap-1 rounded-md text-sm',
          isSelected ? 'bg-accent text-accent-foreground' : 'hover:bg-muted/60',
          showDropHighlight && 'ring-2 ring-primary bg-primary/10',
          isDragging && 'opacity-40',
          depth > 0 && 'border-l ml-3 pl-3'
        )}
        style={depth > 0 ? { marginLeft: `${depth * 8}px` } : undefined}
        ref={(node) => {
          dropRef(node)
          dragRef(node)
        }}
      >
        <button
          type="button"
          onClick={() => {
            onSelectFolder(folder.id)
            setOpen(true)
          }}
          className="flex items-center gap-1.5 flex-1 min-w-0 text-left px-2 py-1.5"
        >
          <span
            role="button"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation()
              setOpen((o) => !o)
            }}
            className="text-muted-foreground shrink-0 cursor-pointer"
          >
            <ChevronRight
              className={cn('size-4 transition-transform', open && 'rotate-90')}
            />
          </span>
          <FolderIcon className="size-4 text-muted-foreground shrink-0" />
          {renaming ? (
            <Input
              autoFocus
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onBlur={() => {
                setRenaming(false)
                if (draftName.trim() && draftName !== folder.name)
                  onRenameFolder(folder.id, draftName.trim())
              }}
              onKeyDown={(e) => {
                e.stopPropagation()
                if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
                if (e.key === 'Escape') {
                  setDraftName(folder.name)
                  setRenaming(false)
                }
              }}
              onClick={(e) => e.stopPropagation()}
              className="flex-1 min-w-0 h-6 text-xs border-none shadow-none focus-visible:ring-0 px-1"
            />
          ) : (
            <span
              className="truncate flex-1 cursor-grab active:cursor-grabbing"
              {...attributes}
              {...listeners}
            >
              {folder.name}
            </span>
          )}
          <span className="ml-auto text-xs text-muted-foreground">{descendantCount}</span>
        </button>
        <Popover>
          <PopoverTrigger
            render={
              <button
                type="button"
                aria-label="Folder actions"
                className="opacity-0 group-hover:opacity-100 p-1 mr-1 rounded text-muted-foreground hover:text-foreground"
              />
            }
          >
            <MoreHorizontal className="size-4" />
          </PopoverTrigger>
          <PopoverContent align="start" sideOffset={4} className="w-44 p-1">
            <PopoverAction
              icon={<FolderIcon className="size-4" />}
              label="New subfolder"
              onSelect={() => {
                onAddFolder(folder.id, 'New folder')
                setOpen(true)
              }}
            />
            <PopoverAction
              icon={<Plus className="size-4" />}
              label="New bookmark"
              onSelect={() => onAddBookmark(folder.id, { name: '', url: '' })}
            />
            <PopoverAction
              icon={<Pencil className="size-4" />}
              label="Rename"
              onSelect={() => setRenaming(true)}
            />
            <PopoverAction
              icon={<Trash2 className="size-4" />}
              label="Delete folder"
              destructive
              onSelect={() => {
                if (window.confirm(`Delete "${folder.name}" and everything inside?`)) {
                  onDeleteFolder(folder.id)
                  if (isSelected) onSelectFolder(null)
                }
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
      {open && (
        <div className="space-y-0.5 mt-0.5">
          {childFolders
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((sub) => (
              <FolderNode
                key={sub.id}
                folder={sub}
                depth={depth + 1}
                state={state}
                selectedFolderId={selectedFolderId}
                onSelectFolder={onSelectFolder}
                onAddFolder={onAddFolder}
                onAddBookmark={onAddBookmark}
                onRenameFolder={onRenameFolder}
                onDeleteFolder={onDeleteFolder}
                onOpenBookmark={onOpenBookmark}
                rootDropId={rootDropId}
                activeDragId={activeDragId}
              />
            ))}
          {childBookmarks
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((bm) => (
              <SidebarBookmarkRow
                key={bm.id}
                bookmark={bm}
                depth={depth + 1}
                onOpen={() => onOpenBookmark(bm.id)}
              />
            ))}
        </div>
      )}
    </div>
  )
}

function SidebarBookmarkRow({
  bookmark,
  depth,
  onOpen,
}: {
  bookmark: Bookmark
  depth: number
  onOpen: () => void
}) {
  const draggableId = `bookmark:${bookmark.id}`
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: draggableId,
  })
  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onOpen}
      style={{ marginLeft: `${depth * 8 + 16}px` }}
      className={cn(
        'group w-full text-left flex items-center gap-2 rounded-md px-2 py-1 text-sm',
        'hover:bg-muted/60',
        isDragging && 'opacity-40'
      )}
    >
      <FileText className="size-3.5 text-muted-foreground shrink-0" />
      <span
        className="truncate flex-1 cursor-grab active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        {bookmark.name}
      </span>
      {bookmark.notes.trim() && (
        <span title="Has notes" className="text-xs text-muted-foreground">
          ●
        </span>
      )}
    </button>
  )
}

function PopoverAction({
  icon,
  label,
  onSelect,
  destructive,
}: {
  icon: React.ReactNode
  label: string
  onSelect: () => void
  destructive?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none',
        'hover:bg-muted focus:bg-muted',
        destructive && 'text-destructive'
      )}
    >
      {icon}
      {label}
    </button>
  )
}
