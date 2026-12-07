import Link from 'next/link'
import { cn } from '@/lib/utils'

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn('text-xs font-medium uppercase tracking-[0.2em] text-bronze', className)}>{children}</p>
}

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pb-10 pt-12 md:px-6 md:pt-16">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="max-w-3xl text-balance font-serif text-4xl font-semibold leading-tight md:text-6xl">{title}</h1>
      {children && <div className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">{children}</div>}
    </div>
  )
}

export function GoldLink({
  href,
  children,
  variant = 'solid',
  className,
}: {
  href: string
  children: React.ReactNode
  variant?: 'solid' | 'outline' | 'ghost-light'
  className?: string
}) {
  const external = href.startsWith('http')
  return (
    <Link
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-medium transition-colors',
        variant === 'solid' && 'bg-gold text-ink hover:bg-gold/90',
        variant === 'outline' && 'border border-foreground/25 text-foreground hover:border-bronze hover:text-bronze',
        variant === 'ghost-light' && 'border border-ink-foreground/40 text-ink-foreground hover:border-gold hover:text-gold',
        className,
      )}
    >
      {children}
    </Link>
  )
}

export function DhivehiText({ text, className }: { text: string; className?: string }) {
  return (
    <div lang="dv" dir="rtl" className={cn('flex flex-col gap-2 text-base', className)}>
      {text
        .split('\n')
        .filter(Boolean)
        .map((line, i) => (
          <p key={i} className={i === 0 ? 'font-semibold' : undefined}>
            {line}
          </p>
        ))}
    </div>
  )
}
