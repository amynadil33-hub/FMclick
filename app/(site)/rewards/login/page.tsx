import type { Metadata } from 'next'
import Link from 'next/link'
import { demoSignIn } from '@/app/actions/auth'
import { SubmitButton } from '@/components/forms'
import { LoginForm } from '@/components/rewards/auth-forms'
import { AuthShell } from '@/components/rewards/auth-shell'
import { isDemoMode } from '@/lib/env'

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next: rawNext, error } = await searchParams
  const next = rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : ''

  return (
    <AuthShell title="Sign in" intro="Check your points, tier and benefits. Staff and admins sign in here too.">
      {error === 'callback' && (
        <p role="alert" className="text-sm text-destructive">
          We couldn’t sign you in from that email link. If you already confirmed your email, sign in below.
        </p>
      )}
      <LoginForm next={next} />
      <p className="text-sm text-muted-foreground">
        New to FM CLICK Rewards?{' '}
        <Link href="/rewards/register" className="font-medium text-bronze underline underline-offset-4">
          Create an account
        </Link>
      </p>
      {isDemoMode && (
        <div className="flex flex-col gap-3 rounded-md border border-dashed border-bronze/60 p-4">
          <p className="text-sm font-medium">Preview: sign in as a demo account</p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Available only while Supabase is not connected. No password needed.
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { role: 'customer', label: 'Demo customer' },
              { role: 'staff', label: 'Demo staff' },
              { role: 'admin', label: 'Demo admin' },
            ].map((d) => (
              <form key={d.role} action={demoSignIn}>
                <input type="hidden" name="role" value={d.role} />
                <input type="hidden" name="next" value={next} />
                <SubmitButton variant="outline">{d.label}</SubmitButton>
              </form>
            ))}
          </div>
        </div>
      )}
    </AuthShell>
  )
}
