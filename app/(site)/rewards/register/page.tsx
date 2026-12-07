import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { RegisterForm } from '@/components/rewards/auth-forms'
import { AuthShell } from '@/components/rewards/auth-shell'
import { getViewer } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Join FM CLICK Rewards',
  description: 'Create an account to earn points on every FM CLICK purchase.',
}

export default async function RegisterPage() {
  if (await getViewer()) redirect('/rewards/join')
  return (
    <AuthShell
      title="Join FM CLICK Rewards"
      intro="Create your account, then add your mobile number to get a membership code to show at the counter."
    >
      <RegisterForm />
      <p className="text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/rewards/login" className="font-medium text-bronze underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
