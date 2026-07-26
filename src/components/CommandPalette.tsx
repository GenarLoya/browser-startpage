import { useEffect, useMemo, useState } from 'react'
import { Bookmark, Folder, Globe, Loader2 } from 'lucide-react'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from './ui'

type Suggestion = [string, string[]]

function jsonp(url: string, signal?: AbortSignal): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const cbName = `__jsonp_cb_${Date.now()}_${Math.random().toString(36).slice(2)}`
    const script = document.createElement('script')
    let settled = false
    const cleanup = () => {
      if (settled) return
      settled = true
      delete (window as unknown as Record<string, unknown>)[cbName]
      script.remove()
    }
    ;(window as unknown as Record<string, unknown>)[cbName] = (data: unknown) => {
      cleanup()
      resolve(data)
    }
    script.onerror = () => {
      cleanup()
      reject(new Error('JSONP request failed'))
    }
    const sep = url.includes('?') ? '&' : '?'
    script.src = `${url}${sep}callback=${cbName}`
    document.head.appendChild(script)
    if (signal) {
      signal.addEventListener('abort', () => {
        cleanup()
        reject(new Error('aborted'))
      })
    }
  })
}

async function fetchSuggestions(query: string, signal: AbortSignal): Promise<string[]> {
  try {
    const data = (await jsonp(
      `https://www.google.com/complete/search?client=firefox&q=${encodeURIComponent(query)}`,
      signal
    )) as Suggestion | undefined
    if (!data || !Array.isArray(data)) return []
    return data[1] ?? []
  } catch {
    return []
  }
}

type LocalHit = {
  kind: 'bookmark' | 'folder'
  node: { id: string; name: string; url?: string }
}

type CommandPaletteProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onLocalSearch: (query: string) => LocalHit[]
  onOpenBookmark: (id: string) => void
  onSelectFolder: (id: string) => void
  onOpenUrl: (url: string) => void
}

export function CommandPalette({
  open,
  onOpenChange,
  onLocalSearch,
  onOpenBookmark,
  onSelectFolder,
  onOpenUrl,
}: CommandPaletteProps) {
  const [value, setValue] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) {
      setValue('')
      setSuggestions([])
      setLoading(false)
      return
    }
  }, [open])

  useEffect(() => {
    if (!value.trim()) {
      setSuggestions([])
      setLoading(false)
      return
    }
    setLoading(true)
    const controller = new AbortController()
    const handle = window.setTimeout(() => {
      fetchSuggestions(value, controller.signal)
        .then((items) => {
          setSuggestions(items)
          setLoading(false)
        })
        .catch(() => setLoading(false))
    }, 200)
    return () => {
      window.clearTimeout(handle)
      controller.abort()
    }
  }, [value])

  const localHits = useMemo(() => (value ? onLocalSearch(value) : []), [value, onLocalSearch])

  const navigate = (target: string) => {
    let url = target
    if (!/^https?:\/\//i.test(url)) {
      url = `https://www.google.com/search?q=${encodeURIComponent(url)}`
    }
    onOpenUrl(url)
  }

  const hasResults = localHits.length > 0 || suggestions.length > 0

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Command palette"
      description="Search bookmarks, folders, or the web"
    >
      <Command shouldFilter={false}>
        <CommandInput
          autoFocus
          value={value}
          onValueChange={setValue}
          placeholder="Search bookmarks, folders, or the web…"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !value.trim()) {
              e.preventDefault()
            }
          }}
        />
        {value.trim() && (
          <CommandList>
            <div className="flex items-center justify-between px-3 py-1 text-xs text-muted-foreground border-b">
              <span>
                {loading ? (
                  <span className="inline-flex items-center gap-1">
                    <Loader2 className="size-3 animate-spin" /> fetching suggestions…
                  </span>
                ) : (
                  `${localHits.length} bookmark${localHits.length === 1 ? '' : 's'} · ${suggestions.length} suggestion${suggestions.length === 1 ? '' : 's'}`
                )}
              </span>
              <span>↑↓ navigate · ↵ open</span>
            </div>
            {!hasResults && !loading && (
              <CommandEmpty>No matches. Press Enter to search Google.</CommandEmpty>
            )}
            {localHits.length > 0 && (
              <CommandGroup heading="Your bookmarks">
                {localHits.map((hit) => (
                  <CommandItem
                    key={hit.node.id}
                    value={`local-${hit.node.id}`}
                    onSelect={() => {
                      if (hit.kind === 'bookmark') onOpenBookmark(hit.node.id)
                      else if (hit.kind === 'folder') onSelectFolder(hit.node.id)
                      onOpenChange(false)
                    }}
                  >
                    {hit.kind === 'folder' ? (
                      <Folder className="size-4 text-muted-foreground" />
                    ) : (
                      <Bookmark className="size-4 text-muted-foreground" />
                    )}
                    <span className="flex-1 truncate">{hit.node.name}</span>
                    {hit.kind === 'bookmark' && (
                      <span className="text-xs text-muted-foreground truncate max-w-40">
                        {hit.node.url}
                      </span>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {suggestions.length > 0 && (
              <CommandGroup heading="Google suggestions">
                {suggestions.map((s) => (
                  <CommandItem
                    key={s}
                    value={`suggest-${s}`}
                    onSelect={() => {
                      navigate(s)
                      onOpenChange(false)
                    }}
                  >
                    <Globe className="size-4 text-muted-foreground" />
                    <span className="truncate">{s}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        )}
      </Command>
    </CommandDialog>
  )
}
