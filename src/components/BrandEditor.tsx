import { useEffect, useState } from 'react'
import { Button } from './ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui'
import { Input } from './ui/input'
import type { Brand } from '../hooks/useBrand'

type BrandEditorProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  brand: Brand
  onSave: (next: Brand) => void
  onReset: () => void
}

export function BrandEditor({ open, onOpenChange, brand, onSave, onReset }: BrandEditorProps) {
  const [icon, setIcon] = useState(brand.icon)
  const [label, setLabel] = useState(brand.label)

  useEffect(() => {
    if (open) {
      setIcon(brand.icon)
      setLabel(brand.label)
    }
  }, [open, brand])

  const handleSave = () => {
    onSave({ icon, label })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-md p-0 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <DialogHeader className="border-b px-6 pt-5 pb-3">
          <DialogTitle>Brand</DialogTitle>
        </DialogHeader>
        <div className="px-6 py-5 flex flex-col gap-4">
          <div className="flex items-center justify-center gap-2 rounded-md border bg-muted/40 px-4 py-6">
            <div className="size-10 rounded bg-primary text-primary-foreground grid place-items-center text-lg font-bold">
              {icon || '★'}
            </div>
            <span className="font-semibold text-lg truncate">{label || 'Startpage'}</span>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-wide text-muted-foreground">
              Icon
            </label>
            <Input
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              placeholder="★"
              maxLength={4}
              className="text-lg text-center"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-wide text-muted-foreground">
              Label
            </label>
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Startpage"
            />
          </div>
        </div>
        <div className="border-t px-6 py-3 flex items-center justify-between gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={onReset}>
            Reset
          </Button>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="button" size="sm" onClick={handleSave}>
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
