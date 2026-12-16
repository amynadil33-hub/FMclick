'use client'

import { Menu, Wallet, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Products' },
  { href: '/about', label: 'About' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/services', label: 'Services' },
  { href: '/contact', label: 'Contact' },
]

export function SiteHeader({ dashboardHref }: { dashboardHref: string | null }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <header className="sticky top-0 z-40 border-b border-gold/25 bg-ink text-ink-foreground">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:h-20 md:px-6">
        <Link href="/" className="flex shrink-0 items-center rounded-sm" onClick={() => setOpen(false)}>
          <Image
            src="/images/logo-mark.png"
            alt="FM CLICK home"
            width={920}
            height={854}
            priority
            className="h-11 w-auto md:h-14"
          />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-5 text-sm tracking-wide lg:gap-7">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={cn(
                    'rounded-sm py-2 transition-colors hover:text-gold',
                    isActive(item.href) ? 'text-gold' : 'text-ink-foreground/80',
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {dashboardHref && (
            <Link
              href={dashboardHref}
              className="hidden rounded-md px-3 py-2 text-sm text-ink-foreground/80 hover:text-gold sm:inline-flex"
            >
              {dashboardHref === '/admin' ? 'Admin' : 'Staff'}
            </Link>
          )}
          <Link
            href="/rewards"
            className="inline-flex items-center gap-2 rounded-md bg-gold px-3 py-2 text-sm font-medium text-ink transition-opacity hover:opacity-90"
          >
            <Wallet className="size-4" aria-hidden="true" />
            My Rewards
          </Link>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-md text-ink-foreground md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-gold/20 md:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col px-4 py-2">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={cn(
                    'block rounded-sm py-3 text-base',
                    isActive(item.href) ? 'text-gold' : 'text-ink-foreground/85',
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            {dashboardHref && (
              <li>
                <Link href={dashboardHref} onClick={() => setOpen(false)} className="block py-3 text-ink-foreground/85">
                  {dashboardHref === '/admin' ? 'Admin portal' : 'Staff dashboard'}
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  )
}
