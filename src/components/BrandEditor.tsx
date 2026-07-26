import { useEffect, useRef, useState } from 'react'
import { Image as ImageIcon, Type, X } from 'lucide-react'
import { Button } from './ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui'
import { Input } from './ui/input'
import { cn } from '../lib/utils'
import type { Brand } from '../hooks/useBrand'

type BrandEditorProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  brand: Brand
  onSave: (next: Brand) => void
  onReset: () => void
}

type Mode = 'text' | 'image'

const MAX_LOGO_BYTES = 256 * 1024

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function BrandEditor({ open, onOpenChange, brand, onSave, onReset }: BrandEditorProps) {
  const [mode, setMode] = useState<Mode>(() => (brand.logoUrl ? 'image' : 'text'))
  const [icon, setIcon] = useState(brand.icon)
  const [label, setLabel] = useState(brand.label)
  const [logoUrl, setLogoUrl] = useState<string | null>(brand.logoUrl)
  const [logoError, setLogoError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (open) {
      setMode(brand.logoUrl ? 'image' : 'text')
      setIcon(brand.icon)
      setLabel(brand.label)
      setLogoUrl(brand.logoUrl)
      setLogoError(null)
    }
  }, [open, brand])

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setLogoError(null)
    if (!/^image\/(png|jpeg|svg\+xml|webp|gif)$/.test(file.type)) {
      setLogoError('Use PNG, JPG, SVG, WEBP or GIF.')
      return
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError('Image must be under 256 KB.')
      return
    }
    try {
      const url = await readFileAsDataUrl(file)
      setLogoUrl(url)
      setMode('image')
    } catch {
      setLogoError('Could not read the file.')
    }
  }

  const handleSave = () => {
    const next: Brand = {
      icon,
      label,
      logoUrl: mode === 'image' ? logoUrl : null,
    }
    onSave(next)
    onOpenChange(false)
  }

  const previewLogo = mode === 'image' ? logoUrl : null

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
            {previewLogo ? (
              <img
                src={previewLogo}
                alt=""
                className="size-10 rounded object-cover bg-background"
              />
            ) : (
              <div className="size-10 rounded bg-primary text-primary-foreground grid place-items-center text-lg font-bold">
                {icon || '★'}
              </div>
            )}
            <span className="font-semibold text-lg truncate">{label || 'Startpage'}</span>
          </div>

          <div className="flex rounded-md border p-0.5 bg-muted/40 self-start">
            <button
              type="button"
              onClick={() => setMode('text')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium transition-colors',
                mode === 'text'
                  ? 'bg-background shadow-sm text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Type className="size-3.5" />
              Text
            </button>
            <button
              type="button"
              onClick={() => setMode('image')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium transition-colors',
                mode === 'image'
                  ? 'bg-background shadow-sm text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <ImageIcon className="size-3.5" />
              Image
            </button>
          </div>

          {mode === 'text' ? (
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
          ) : (
            <div className="flex flex-col gap-2">
              <label className="text-xs uppercase tracking-wide text-muted-foreground">
                Logo
              </label>
              <div className="flex items-center gap-3">
                <div className="size-12 rounded border bg-background grid place-items-center overflow-hidden shrink-0">
                  {logoUrl ? (
                    <img src={logoUrl} alt="" className="size-full object-contain" />
                  ) : (
                    <ImageIcon className="size-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif"
                    className="sr-only"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileRef.current?.click()}
                    >
                      Upload
                    </Button>
                    {logoUrl ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setLogoUrl(null)
                          if (fileRef.current) fileRef.current.value = ''
                        }}
                      >
                        <X className="size-3.5" />
                        Remove
                      </Button>
                    ) : null}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    PNG, JPG, SVG, WEBP or GIF · max 256 KB.
                  </p>
                  {logoError ? (
                    <p className="text-[11px] text-destructive">{logoError}</p>
                  ) : null}
                </div>
              </div>
            </div>
          )}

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
