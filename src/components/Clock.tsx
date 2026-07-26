import { useEffect, useState } from 'react'

const ASCII: Record<string, string[]> = {
  '0': ['███', '█ █', '█ █', '█ █', '███'],
  '1': [' █ ', '██ ', ' █ ', ' █ ', '███'],
  '2': ['███', '  █', '███', '█  ', '███'],
  '3': ['███', '  █', '███', '  █', '███'],
  '4': ['█ █', '█ █', '███', '  █', '  █'],
  '5': ['███', '█  ', '███', '  █', '███'],
  '6': ['███', '█  ', '███', '█ █', '███'],
  '7': ['███', '  █', '  █', '  █', '  █'],
  '8': ['███', '█ █', '███', '█ █', '███'],
  '9': ['███', '█ █', '███', '  █', '███'],
  ':': ['   ', ' █ ', '   ', ' █ ', '   '],
}

const ROWS = 5

function renderAsciiTime(time: string): string[] {
  const rows = Array.from({ length: ROWS }, () => '')
  for (const char of time) {
    const glyph = ASCII[char] ?? ['???', '???', '???', '???', '???']
    for (let i = 0; i < ROWS; i++) {
      if (rows[i].length > 0) rows[i] += ' '
      rows[i] += glyph[i]
    }
  }
  return rows
}

function formatTime(d: Date) {
  return d.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

function formatDate(d: Date) {
  return d
    .toLocaleDateString(undefined, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    .replace(/^./, (c) => c.toUpperCase())
}

export function Clock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const lines = renderAsciiTime(formatTime(now))

  return (
    <div className="flex flex-col items-center text-center py-4 select-none">
      <pre
        aria-label={formatTime(now)}
        className="font-mono leading-tight text-foreground whitespace-pre"
        style={{
          fontSize: 'clamp(0.45rem, 0.8vw, 0.7rem)',
          letterSpacing: '0.1em',
        }}
      >
        {lines.map((line, i) => (
          <span key={i} className="block">
            {line}
          </span>
        ))}
      </pre>
      <span className="mt-3 text-xs sm:text-sm uppercase tracking-[0.3em] text-muted-foreground">
        {formatDate(now)}
      </span>
    </div>
  )
}
