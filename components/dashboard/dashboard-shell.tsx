import Image from 'next/image'
import Link from 'next/link'
import { signOut } from '@/app/actions/auth'
import { SubmitButton } from '@/components/forms'
import { DemoBanner } from '@/components/site/demo-banner'
import type { Viewer } from '@/lib/auth'

export function DashboardShell({
  viewer,
  nav,
  children,
}: {
  viewer: Viewer
  nav: { href: string; label: string }[]
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <DemoBanner />
      <header className="border-b border-gold/25 bg-ink text-ink-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 md:px-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="rounded-sm">
              <Image src="/images/logo-mark.png" alt="FM CLICK website" width={920} height={854} className="h-10 w-auto" />
            </Link>
            <nav aria-label="Dashboard">
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-ink-foreground/80 hover:text-gold">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-ink-foreground/70 sm:inline">
              {viewer.name} <span className="text-gold">· {viewer.role}</span>
            </span>
            <form action={signOut}>
              <SubmitButton variant="gold" className="py-1.5">
                Sign out
              </SubmitButton>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:px-6">{children}</main>
    </div>
  )
}
