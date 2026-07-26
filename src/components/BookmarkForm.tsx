import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Save, Trash2 } from 'lucide-react'
import { Button, buttonVariants } from './ui/button'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import type { Bookmark, NodeId } from '../lib/types'

type BookmarkFormProps = {
  bookmark: Bookmark
  onChange: (id: NodeId, patch: Partial<Pick<Bookmark, 'name' | 'url' | 'notes'>>) => void
  onDelete: (id: NodeId) => void
  onSave: (saved: () => void) => void
  onCancel: () => void
  rightSlot?: React.ReactNode
}

export function BookmarkForm({
  bookmark,
  onChange,
  onDelete,
  onSave,
  onCancel,
  rightSlot,
}: BookmarkFormProps) {
  const [name, setName] = useState(bookmark.name)
  const [url, setUrl] = useState(bookmark.url)
  const [notes, setNotes] = useState(bookmark.notes)
  const [showPreview, setShowPreview] = useState(true)

  useEffect(() => {
    setName(bookmark.name)
    setUrl(bookmark.url)
    setNotes(bookmark.notes)
    setShowPreview(true)
  }, [bookmark.id])

  const dirty =
    name !== bookmark.name || url !== bookmark.url || notes !== bookmark.notes

  const [, faviconSrc] = (() => {
    try {
      const u = new URL(url || bookmark.url)
      const host = u.hostname.replace(/^www\./, '')
      return [host, `https://www.google.com/s2/favicons?domain=${host}&sz=64`]
    } catch {
      return ['', '']
    }
  })()

  const handleSave = () => {
    onChange(bookmark.id, {
      name: name.trim() || bookmark.url || 'Untitled',
      url: url.trim(),
      notes,
    })
    onSave(() => {
      setName(name.trim() || bookmark.url || 'Untitled')
      setUrl(url.trim())
      setNotes(notes)
    })
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="border-b px-4 py-3 flex flex-col gap-2">
        <div className="flex items-start gap-3">
          {faviconSrc ? (
            <img
              src={faviconSrc}
              alt=""
              className="size-8 rounded shrink-0 mt-0.5"
              loading="lazy"
              onError={(e) => {
                ;(e.currentTarget as HTMLImageElement).style.display = 'none'
              }}
            />
          ) : (
            <div className="size-8 rounded bg-muted shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0 flex flex-col gap-1">
            <Input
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
          </div>
          {rightSlot}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowPreview((v) => !v)}
          >
            {showPreview ? 'Hide preview' : 'Show preview'}
          </Button>
          {url && (
            <a
              href={url.startsWith('http') ? url : `https://${url}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Open ↗
            </a>
          )}
          {dirty && (
            <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-amber-500" />
              Unsaved
            </span>
          )}
          <span className="ml-auto" />
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => {
              if (window.confirm(`Delete "${bookmark.name}"?`)) {
                onDelete(bookmark.id)
              }
            }}
          >
            <Trash2 className="size-3" /> Delete
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" size="sm" onClick={handleSave} disabled={!dirty}>
            <Save className="size-3" /> Save
          </Button>
        </div>
      </div>
      <div className={`flex-1 grid overflow-hidden ${showPreview ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <div className="border-r overflow-hidden flex flex-col">
          <div className="px-3 py-1.5 text-xs uppercase tracking-wide text-muted-foreground border-b">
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
            <div className="px-3 py-1.5 text-xs uppercase tracking-wide text-muted-foreground border-b">
              Preview
            </div>
            <div className="px-4 py-3 prose prose-sm dark:prose-invert max-w-none">
              {notes.trim() ? (
                <ReactMarkdown>{notes}</ReactMarkdown>
              ) : (
                <span className="text-muted-foreground">No notes yet.</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
