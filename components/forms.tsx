'use client'

import { Loader2 } from 'lucide-react'
import { useFormStatus } from 'react-dom'
import { cn } from '@/lib/utils'

export function SubmitButton({
  children,
  pendingLabel,
  className,
  variant = 'gold',
  name,
  value,
}: {
  children: React.ReactNode
  pendingLabel?: string
  className?: string
  variant?: 'gold' | 'ink' | 'outline' | 'danger'
  name?: string
  value?: string
}) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-60',
        variant === 'gold' && 'bg-gold text-ink hover:bg-gold/90',
        variant === 'ink' && 'bg-ink text-ink-foreground hover:bg-ink/90',
        variant === 'outline' && 'border border-border hover:border-bronze hover:text-bronze',
        variant === 'danger' && 'bg-destructive text-background hover:bg-destructive/90',
        className,
      )}
    >
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  )
}

export function FormMessage({ state }: { state: { error?: string; message?: string } }) {
  if (state.error)
    return (
      <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {state.error}
      </p>
    )
  if (state.message)
    return (
      <p role="status" className="rounded-md border border-bronze/40 bg-gold/15 px-3 py-2 text-sm">
        {state.message}
      </p>
    )
  return null
}

export function Field({
  label,
  hint,
  children,
  htmlFor,
}: {
  label: string
  hint?: string
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export const inputClass =
  'w-full rounded-md border border-input bg-background px-3 py-2.5 text-base outline-none transition-colors focus-visible:border-bronze focus-visible:ring-2 focus-visible:ring-gold/40 md:text-sm'
