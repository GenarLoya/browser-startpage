import * as React from 'react'
import { cn } from '../../lib/utils'

function InputGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        'relative flex w-full min-w-0 items-center rounded-md border border-input bg-transparent shadow-sm outline-none focus-within:ring-2 focus-within:ring-ring',
        className
      )}
      {...props}
    />
  )
}

function InputGroupAddon({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align="inline-start"
      className={cn(
        'flex items-center justify-center pl-3 text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0',
        className
      )}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button')) return
        const input = (e.currentTarget.parentElement?.querySelector('input') as HTMLInputElement | null)
        input?.focus()
      }}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentProps<'input'>) {
  return (
    <input
      data-slot="input-group-control"
      className={cn(
        'flex-1 bg-transparent px-3 py-1 text-sm outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:opacity-50 border-0 shadow-none focus-visible:ring-0',
        className
      )}
      {...props}
    />
  )
}

export { InputGroup, InputGroupAddon, InputGroupInput }
