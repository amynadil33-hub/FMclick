'use server'

import { redirect } from 'next/navigation'
import { getViewer } from '@/lib/auth'
import { repo } from '@/lib/data'
import type { FormState } from './auth'

export async function joinRewards(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await getViewer()
  if (!viewer) return { error: 'Please sign in first.' }
  const result = await repo.registerSelf(viewer, {
    fullName: String(formData.get('fullName') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    birthday: String(formData.get('birthday') ?? '') || null,
  })
  if (!result.ok) return { error: result.error }
  redirect('/rewards?joined=1')
}

export async function linkExistingMembership(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await getViewer()
  if (!viewer) return { error: 'Please sign in first.' }
  const result = await repo.linkMembership(
    viewer,
    String(formData.get('code') ?? ''),
    String(formData.get('phone') ?? ''),
  )
  if (!result.ok) return { error: result.error }
  redirect('/rewards?linked=1')
}
