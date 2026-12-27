import { Check, Lock } from 'lucide-react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { signOut } from '@/app/actions/auth'
import { FormMessage, SubmitButton } from '@/components/forms'
import { MembershipCard } from '@/components/rewards/membership-card'
import { requireViewer } from '@/lib/auth'
import { repo } from '@/lib/data'
import {
  REDEMPTION_MIN,
  benefitStatuses,
  canRedeem,
  formatMvr,
  formatPoints,
  redeemablePoints,
  redemptionGap,
  tierProgress,
} from '@/lib/loyalty/engine'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'My Rewards', robots: { index: false } }

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Indian/Maldives' })

export default async function RewardsPage({
  searchParams,
}: {
  searchParams: Promise<{ joined?: string; linked?: string; denied?: string }>
}) {
  const viewer = await requireViewer('/rewards')
  const params = await searchParams
  const member = await repo.getMemberForUser(viewer.id)
  if (!member) {
    if (viewer.role !== 'customer') redirect(viewer.role === 'admin' ? '/admin' : '/staff')
    redirect('/rewards/join')
  }

  const [transactions, claims] = await Promise.all([
    repo.listTransactions({ memberId: member.id, limit: 20 }),
    repo.listClaims(member.id),
  ])
  const progress = tierProgress(member.lifetime)
  const benefits = benefitStatuses(member.lifetime, claims, new Date())
  const redeemable = canRedeem(member.available)
  const spendable = redeemablePoints(member.available)
  const toRedeem = Math.min(100, (member.available / REDEMPTION_MIN) * 100)

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 md:px-6 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-bronze">My Rewards</p>
          <h1 className="font-serif text-4xl font-semibold">{`Hello, ${member.fullName.split(' ')[0]}`}</h1>
        </div>
        <form action={signOut}>
          <SubmitButton variant="outline">Sign out</SubmitButton>
        </form>
      </div>

      {params.joined && <FormMessage state={{ message: 'Welcome to FM CLICK Rewards! Show your code at the counter to earn points.' }} />}
      {params.linked && <FormMessage state={{ message: 'Your in-store membership is now linked to this account.' }} />}
      {params.denied && <FormMessage state={{ error: 'That area is for FM CLICK staff only.' }} />}
      {member.isDemo && (
        <p className="text-xs text-muted-foreground">This is a labelled demo member used for previewing the app.</p>
      )}

      <section aria-label="Membership and points" className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <MembershipCard tier={progress.current} member={member} />

        <div className="flex flex-col justify-between gap-5 rounded-lg border border-border p-5 sm:p-6">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
              <h2 className="font-semibold">Lifetime points</h2>
              <span className="ltr-num font-medium">{formatPoints(member.lifetime)}</span>
            </div>
            <div
              role="progressbar"
              aria-label="Progress to next tier"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress.percent)}
              className="h-2 overflow-hidden rounded-full bg-muted"
            >
              <div className="h-full rounded-full bg-bronze" style={{ width: `${progress.percent}%` }} />
            </div>
            <p className="text-sm text-muted-foreground">
              {progress.next
                ? `${formatPoints(progress.remaining)} more lifetime points to reach ${progress.next.name}.`
                : 'You have reached the highest tier.'}
            </p>
          </div>
          <div className="flex flex-col gap-2 border-t border-border pt-4">
            <h2 className="text-sm font-semibold">Store credit</h2>
            <div
              role="progressbar"
              aria-label="Progress to redemption"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(toRedeem)}
              className="h-2 overflow-hidden rounded-full bg-muted"
            >
              <div className="h-full rounded-full bg-bronze" style={{ width: `${toRedeem}%` }} />
            </div>
            <p className="text-sm leading-relaxed">
              {redeemable
                ? `You can use up to ${formatMvr(spendable)} as store credit. Your first 1,000 points remain locked.`
                : member.available >= REDEMPTION_MIN
                  ? 'Your first 1,000 points are locked. Earn additional points to use as store credit.'
                  : `${formatPoints(redemptionGap(member.available))} more points to build your locked 1,000-point balance. After that, only additional points can be used.`}
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl font-semibold">Your benefits</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {benefits.map((b) => (
            <li
              key={b.kind}
              className={cn(
                'flex items-start gap-3 rounded-md border p-4',
                b.available ? 'border-bronze/60 bg-gold/10' : 'border-border',
              )}
            >
              {b.unlocked ? (
                <Check className="mt-0.5 size-5 shrink-0 text-bronze" aria-hidden="true" />
              ) : (
                <Lock className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              )}
              <div className="flex flex-col gap-0.5">
                <p className={cn('font-medium', !b.unlocked && 'text-muted-foreground')}>{b.label}</p>
                <p className="text-sm text-muted-foreground">
                  {!b.unlocked
                    ? 'Locked. Keep earning to unlock.'
                    : b.claimedThisPeriod
                      ? `Collected${b.lastClaimedAt ? ` on ${dateFmt.format(new Date(b.lastClaimedAt))}` : ''}.`
                      : 'Ready to collect in store.'}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl font-semibold">History</h2>
        {transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No purchases yet. Show your code at your next visit.</p>
        ) : (
          <ul className="divide-y divide-border rounded-md border border-border">
            {transactions.map((tx) => (
              <li key={tx.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <div className="flex flex-col">
                  <span className="font-medium">
                    {tx.kind === 'reversal' ? 'Correction' : `Purchase ${tx.receiptNo ?? ''}`}
                    {tx.reversedById && <span className="ml-2 text-xs text-muted-foreground">(reversed)</span>}
                  </span>
                  <span className="text-xs text-muted-foreground">{dateFmt.format(new Date(tx.createdAt))}</span>
                </div>
                <div className="ltr-num flex flex-col items-end">
                  <span className={tx.earned < 0 ? 'text-destructive' : 'text-foreground'}>
                    {`${tx.earned >= 0 ? '+' : ''}${formatPoints(tx.earned)} pts`}
                  </span>
                  {tx.credit !== 0 && (
                    <span className="text-xs text-muted-foreground">{`${formatMvr(Math.abs(tx.credit))} credit ${tx.credit > 0 ? 'used' : 'restored'}`}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
