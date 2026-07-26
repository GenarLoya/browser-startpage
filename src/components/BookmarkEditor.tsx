import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import type { Folder, NodeId } from '../lib/types'

type BookmarkEditorProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultFolderId: NodeId | null
  folders: Folder[]
  onCreate: (
    parentId: NodeId,
    partial: { name: string; url: string; notes?: string }
  ) => NodeId
}

export function BookmarkEditor({
  open,
  onOpenChange,
  defaultFolderId,
  folders,
  onCreate,
}: BookmarkEditorProps) {
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [parentId, setParentId] = useState<NodeId | ''>('')
  const [showPreview, setShowPreview] = useState(true)

  useEffect(() => {
    if (open) {
      setName('')
      setUrl('')
      setNotes('')
      setParentId(defaultFolderId ?? '')
      setShowPreview(true)
    }
  }, [open, defaultFolderId])

  const handleCreate = () => {
    const target = parentId || defaultFolderId
    if (!target || !url.trim()) return
    onCreate(target, {
      name: name.trim() || url.trim(),
      url: url.trim(),
      notes,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[90vh] max-w-3xl p-0 overflow-hidden grid-rows-[auto_1fr]"
        onClick={(e) => e.stopPropagation()}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>New bookmark</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col h-full max-h-[90vh] overflow-hidden">
          <div className="border-b px-6 pt-6 pb-3 flex flex-col gap-2">
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Title"
              className="text-lg font-semibold border-none shadow-none px-0 h-auto focus-visible:ring-0"
            />
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://…"
              className="text-sm text-muted-foreground h-8"
            />
            <div className="flex items-center gap-2">
              <div className="relative">
                <select
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value as NodeId | '')}
                  className="h-8 appearance-none rounded-md border border-input bg-transparent pl-2 pr-7 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="">Root</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">
                  ▾
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPreview((v) => !v)}
              >
                {showPreview ? 'Hide preview' : 'Show preview'}
              </Button>
            </div>
          </div>
          <div
            className={`flex-1 grid overflow-hidden ${showPreview ? 'grid-cols-2' : 'grid-cols-1'}`}
          >
            <div className="border-r overflow-hidden flex flex-col">
              <div className="px-4 py-2 text-xs uppercase tracking-wide text-muted-foreground border-b">
                Notes (markdown)
              </div>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="# Heading&#10;Write notes in **markdown**, Obsidian-style…"
                className="flex-1 rounded-none border-0 shadow-none focus-visible:ring-0 font-mono resize-none"
              />
            </div>
            {showPreview && (
              <div className="overflow-auto">
                <div className="px-4 py-2 text-xs uppercase tracking-wide text-muted-foreground border-b">
                  Preview
                </div>
                <div className="px-4 py-3 prose prose-sm dark:prose-invert max-w-none">
                  {notes.trim() ? (
                    notes
                  ) : (
                    <span className="text-muted-foreground">No notes yet.</span>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="border-t px-6 py-3 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="button" size="sm" onClick={handleCreate} disabled={!url.trim()}>
              Create
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
