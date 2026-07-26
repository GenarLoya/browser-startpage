import { X } from 'lucide-react'
import { Button } from './ui/button'
import { BookmarkForm } from './BookmarkForm'
import type { Bookmark, NodeId } from '../lib/types'

type BookmarkPanelProps = {
  bookmark: Bookmark
  onChange: (id: NodeId, patch: Partial<Pick<Bookmark, 'name' | 'url' | 'notes'>>) => void
  onDelete: (id: NodeId) => void
  onClose: () => void
}

export function BookmarkPanel({ bookmark, onChange, onDelete, onClose }: BookmarkPanelProps) {
  return (
    <aside className="border-l flex flex-col h-full overflow-hidden">
      <BookmarkForm
        bookmark={bookmark}
        onChange={onChange}
        onDelete={(id) => {
          onDelete(id)
          onClose()
        }}
        onSave={(after) => {
          after()
        }}
        onCancel={() => {
          onChange(bookmark.id, {
            name: bookmark.name,
            url: bookmark.url,
            notes: bookmark.notes,
          })
          onClose()
        }}
        rightSlot={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close panel"
            className="mt-0.5"
          >
            <X className="size-4" />
          </Button>
        }
      />
    </aside>
  )
}
