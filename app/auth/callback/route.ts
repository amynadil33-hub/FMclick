import { NextResponse } from 'next/server'
import { isDemoMode } from '@/lib/env'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const nextParam = searchParams.get('next') ?? '/rewards/join'
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/rewards'

  if (!isDemoMode && code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(`${origin}${next}`)
  }
  return NextResponse.redirect(`${origin}/rewards/login?error=callback`)
}
