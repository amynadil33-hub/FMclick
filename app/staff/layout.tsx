import type { Metadata } from 'next'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/lib/auth'

export const metadata: Metadata = { title: 'Staff counter', robots: { index: false } }

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireRole(['staff', 'admin'], '/staff')
  const nav = [
    { href: '/staff', label: 'Counter' },
    { href: '/staff?enrol=1', label: 'Enrol member' },
    ...(viewer.role === 'admin' ? [{ href: '/admin', label: 'Admin' }] : []),
  ]
  return (
    <DashboardShell viewer={viewer} nav={nav}>
      {children}
    </DashboardShell>
  )
}
