import { Search } from 'lucide-react'
import { cn } from '../lib/utils'

type OmniboxProps = {
  onClick: () => void
}

export function Omnibox({ onClick }: OmniboxProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group flex w-full items-center gap-2 rounded-lg border border-transparent',
        'bg-muted/40 hover:bg-muted/70',
        'px-3 h-9 text-sm text-muted-foreground',
        'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'
      )}
    >
      <Search className="size-4 shrink-0" />
      <span className="flex-1 text-left">Filter…</span>
      <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border bg-background/60 px-1.5 py-0.5 text-xs font-mono text-muted-foreground group-hover:bg-background">
        /
      </kbd>
    </button>
  )
}
