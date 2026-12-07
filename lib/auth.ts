import 'server-only'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { demoState } from '@/lib/data/demo'
import { isDemoMode } from '@/lib/env'
import type { Actor, Role } from '@/lib/loyalty/types'
import { createClient } from '@/lib/supabase/server'

export const DEMO_COOKIE = 'fmc_demo_uid'

export interface Viewer extends Actor {
  email: string
}

export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (isDemoMode) {
    const uid = (await cookies()).get(DEMO_COOKIE)?.value
    const user = uid ? demoState().db.users.find((u) => u.id === uid) : undefined
    return user ? { id: user.id, email: user.email, name: user.name, role: user.role } : null
  }
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .maybeSingle()
  return {
    id: user.id,
    email: user.email ?? '',
    name: profile?.full_name || user.email || 'Member',
    role: (profile?.role as Role) ?? 'customer',
  }
})

export async function requireViewer(next: string): Promise<Viewer> {
  const viewer = await getViewer()
  if (!viewer) redirect(`/rewards/login?next=${encodeURIComponent(next)}`)
  return viewer
}

export async function requireRole(roles: Role[], next: string): Promise<Viewer> {
  const viewer = await requireViewer(next)
  if (!roles.includes(viewer.role)) redirect('/rewards?denied=1')
  return viewer
}

/** For server actions: returns the viewer or null without redirecting. */
export async function actorWithRole(roles: Role[]): Promise<Viewer | null> {
  const viewer = await getViewer()
  return viewer && roles.includes(viewer.role) ? viewer : null
}
