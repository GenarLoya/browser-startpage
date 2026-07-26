import { useCallback, useState } from 'react'

export type Brand = {
  icon: string
  logoUrl: string | null
  label: string
}

const STORAGE_KEY = 'browser-startpage:brand'

const DEFAULT_BRAND: Brand = {
  icon: '★',
  logoUrl: null,
  label: 'Startpage',
}

function readStored(): Brand {
  if (typeof window === 'undefined') return DEFAULT_BRAND
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_BRAND
    const parsed = JSON.parse(raw) as Partial<Brand>
    return {
      icon: typeof parsed.icon === 'string' ? parsed.icon : DEFAULT_BRAND.icon,
      logoUrl:
        typeof parsed.logoUrl === 'string' && parsed.logoUrl.startsWith('data:')
          ? parsed.logoUrl
          : null,
      label:
        typeof parsed.label === 'string' && parsed.label.trim()
          ? parsed.label
          : DEFAULT_BRAND.label,
    }
  } catch {
    return DEFAULT_BRAND
  }
}

export function useBrand() {
  const [brand, setBrand] = useState<Brand>(() => readStored())

  const updateBrand = useCallback((patch: Partial<Brand>) => {
    setBrand((prev) => {
      const next: Brand = {
        icon: typeof patch.icon === 'string' ? patch.icon : prev.icon,
        logoUrl:
          typeof patch.logoUrl === 'string' && patch.logoUrl.startsWith('data:')
            ? patch.logoUrl
            : prev.logoUrl,
        label:
          typeof patch.label === 'string' && patch.label.trim()
            ? patch.label
            : prev.label,
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
  }, [])

  const resetBrand = useCallback(() => {
    setBrand(DEFAULT_BRAND)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_BRAND))
    } catch {}
  }, [])

  return { brand, updateBrand, resetBrand }
}
