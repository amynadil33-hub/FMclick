import type { Metadata } from 'next'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/lib/auth'

export const metadata: Metadata = { title: 'Admin', robots: { index: false } }

const NAV = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/content', label: 'Content' },
  { href: '/admin/products', label: 'Products' },
  { href: '/admin/gallery', label: 'Gallery' },
  { href: '/admin/transactions', label: 'Transactions' },
  { href: '/staff', label: 'Counter' },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireRole(['admin'], '/admin')
  return (
    <DashboardShell viewer={viewer} nav={NAV}>
      {children}
    </DashboardShell>
  )
}
