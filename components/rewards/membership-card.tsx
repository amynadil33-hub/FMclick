import Image from 'next/image'
import { formatPoints, type Tier } from '@/lib/loyalty/engine'
import type { Member } from '@/lib/loyalty/types'

export function MembershipCard({
  tier,
  member,
}: {
  tier: Tier
  member?: Pick<Member, 'fullName' | 'code' | 'available'>
}) {
  return (
    <div className="membership-card relative isolate flex min-h-64 min-w-0 flex-col justify-between gap-8 overflow-hidden rounded-2xl border p-5 text-left sm:p-7" data-tier={tier.id}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Image src="/images/logo-mark.png" alt="" width={42} height={39} className="h-auto w-9 shrink-0" />
          <div>
            <p className="font-serif text-xl font-semibold leading-none tracking-wide">FM CLICK</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em]">Perfume Shop</p>
          </div>
        </div>
        <span className="rounded-full border border-current/35 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider">
          {tier.name}
        </span>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em]">Loyalty Rewards</p>
          {member && <p className="mt-1 font-serif text-3xl font-semibold leading-none [overflow-wrap:anywhere]">{member.fullName}</p>}
        </div>
        {member ? (
          <dl className="flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-current/25 pt-3">
            <div>
              <dt className="text-xs">Member code</dt>
              <dd className="ltr-num font-semibold [overflow-wrap:anywhere]">{member.code}</dd>
            </div>
            <div>
              <dt className="text-xs">Available points</dt>
              <dd className="ltr-num font-semibold">{formatPoints(member.available)} pts</dd>
            </div>
          </dl>
        ) : (
          <p className="border-t border-current/25 pt-3 text-sm">Unlock {tier.name} at {formatPoints(tier.min)} lifetime points</p>
        )}
      </div>
    </div>
  )
}
