'use server'

import { cookies, headers } from 'next/headers'
import { redirect, RedirectType } from 'next/navigation'
import { DEMO_COOKIE } from '@/lib/auth'
import { demoState } from '@/lib/data/demo'
import { isDemoMode } from '@/lib/env'
import { createClient } from '@/lib/supabase/server'

export interface FormState {
  error?: string
  message?: string
}

function safeNext(value: FormDataEntryValue | null, fallback = '/rewards') {
  const next = typeof value === 'string' ? value : ''
  return next.startsWith('/') && !next.startsWith('//') ? next : fallback
}

function homeFor(role: string) {
  return role === 'admin' ? '/admin' : role === 'staff' ? '/staff' : '/rewards'
}

async function setDemoUser(uid: string) {
  ;(await cookies()).set(DEMO_COOKIE, uid, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 8,
  })
}

export async function demoSignIn(formData: FormData) {
  if (!isDemoMode) redirect('/rewards/login')
  const role = String(formData.get('role'))
  const user = demoState().db.users.find((u) => u.id === `usr_${role}`)
  if (!user) redirect('/rewards/login')
  await setDemoUser(user.id)
  redirect(safeNext(formData.get('next'), homeFor(user.role)))
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  if (!email || !password) return { error: 'Enter your email and password.' }

  if (isDemoMode) {
    const user = demoState().db.users.find((u) => u.email === email)
    if (!user) return { error: 'Invalid email or password.' }
    await setDemoUser(user.id)
    redirect(safeNext(formData.get('next'), homeFor(user.role)))
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    if (error.code === 'email_not_confirmed') return { error: 'Please confirm your email first, then sign in.' }
    if (error.status === 429) return { error: 'Too many attempts. Please wait a moment and try again.' }
    if (error.code === 'invalid_credentials') return { error: 'Invalid email or password.' }
    console.error('[fmclick] sign-in failed', error.code, error.status)
    return { error: 'Sign-in is unavailable right now. Please try again.' }
  }
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle()
  redirect(safeNext(formData.get('next'), homeFor(profile?.role ?? 'customer')))
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const fullName = String(formData.get('fullName') ?? '').trim().replace(/\s+/g, ' ')
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  if (fullName.length < 2 || fullName.length > 80) return { error: 'Enter your full name.' }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return { error: 'Enter a valid email address.' }
  if (password.length < 8 || password.length > 72) return { error: 'Use a password of at least 8 characters.' }

  if (isDemoMode) {
    const { db } = demoState()
    let user = db.users.find((u) => u.email === email)
    if (!user) {
      user = { id: `usr_${Date.now().toString(36)}`, email, name: fullName, role: 'customer' }
      db.users.push(user)
    }
    await setDemoUser(user.id)
    redirect('/rewards/join')
  }

  const origin = (await headers()).get('origin')
  const devRedirect = process.env.NODE_ENV === 'development'
    ? process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL
    : undefined
  // The callback's default destination is the rewards join page.
  const emailRedirectTo = devRedirect || (origin ? new URL('/auth/callback', origin).href : undefined)
  if (!emailRedirectTo) return { error: 'We could not start email confirmation. Reload the sign-up page and try again.' }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo,
      data: { full_name: fullName },
    },
  })
  if (error) {
    if (error.code === 'weak_password') return { error: 'Please choose a stronger password.' }
    if (error.status === 429) return { error: 'Too many attempts. Please wait a moment and try again.' }
    console.error('[fmclick] sign-up failed', error.code, error.status)
    return { error: 'We could not create your account. Please try again.' }
  }
  if (data.session) redirect('/rewards/join')
  return { message: `Check ${email} for a confirmation link, then come back to finish joining.` }
}

async function endSession(scope: 'global' | 'local') {
  if (isDemoMode) {
    ;(await cookies()).delete(DEMO_COOKIE)
    return null
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signOut({ scope })
  return error
}

export async function signOut() {
  await endSession('global')
  redirect('/')
}

export async function cancelJoining() {
  const error = await endSession('local')
  if (error) redirect('/rewards/join?cancel=failed', RedirectType.replace)
  redirect('/', RedirectType.replace)
}
