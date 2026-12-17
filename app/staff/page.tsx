import { Search } from 'lucide-react'
import Link from 'next/link'
import { FormMessage, inputClass } from '@/components/forms'
import { BenefitPanel, EnrolForm, SaleForm } from '@/components/staff/staff-forms'
import { repo } from '@/lib/data'
import { benefitStatuses, formatMvr, formatPoints, redeemablePoints, tierFor } from '@/lib/loyalty/engine'

const timeFmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Indian/Maldives',
})

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
      <h2 className="font-serif text-xl font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export default async function StaffPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; member?: string; enrol?: string; enrolled?: string }>
}) {
  const params = await searchParams
  const query = (params.q ?? '').trim().slice(0, 60)
  const [results, member] = await Promise.all([
    query ? repo.searchMembers(query, 50) : repo.listMembers(),
    params.member ? repo.getMember(params.member) : Promise.resolve(null),
  ])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-3xl font-semibold">Counter</h1>
        <p className="text-sm text-muted-foreground">Select an existing customer or search by member code, phone or name.</p>
      </div>

      <form role="search" className="flex gap-2">
        <label htmlFor="q" className="sr-only">
          Search members
        </label>
        <input id="q" name="q" defaultValue={query} placeholder="FMC-1001, 7771234 or name" className={inputClass} />
        <button type="submit" className="inline-flex items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-ink-foreground">
          <Search className="size-4" aria-hidden="true" />
          Search
        </button>
      </form>

      <section className="flex flex-col gap-3" aria-labelledby="customer-list-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="customer-list-heading" className="font-serif text-xl font-semibold">
              {query ? 'Search results' : 'All customers'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {results.length === 1 ? '1 customer' : `${results.length} customers`}
            </p>
          </div>
          {query && (
            <Link href="/staff" className="text-sm font-medium text-bronze underline underline-offset-4">
              Show all customers
            </Link>
          )}
        </div>
        <ul className="divide-y divide-border rounded-md border border-border">
          {results.length === 0 && (
            <li className="px-4 py-3 text-sm text-muted-foreground">
              {query ? 'No customers found.' : 'No customers have been enrolled yet.'}
            </li>
          )}
          {results.map((m) => (
            <li key={m.id}>
              <Link
                href={`/staff?member=${m.id}`}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm hover:bg-muted"
              >
                <span className="font-medium">
                  {m.fullName}
                  {m.isDemo && <span className="ml-2 text-xs text-muted-foreground">demo</span>}
                </span>
                <span className="ltr-num text-muted-foreground">{`${m.code} · ${m.phone} · ${tierFor(m.lifetime).name}`}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {params.enrol && !member && (
        <Panel title="Enrol a new member">
          <EnrolForm />
        </Panel>
      )}

      {params.member && !member && <FormMessage state={{ error: 'Member not found.' }} />}

      {member && <MemberWorkspace memberId={member.id} enrolled={Boolean(params.enrolled)} />}
    </div>
  )
}

async function MemberWorkspace({ memberId, enrolled }: { memberId: string; enrolled: boolean }) {
  const member = await repo.getMember(memberId)
  if (!member) return null
  const [claims, transactions] = await Promise.all([
    repo.listClaims(member.id),
    repo.listTransactions({ memberId: member.id, limit: 8 }),
  ])
  const tier = tierFor(member.lifetime)
  const benefits = benefitStatuses(member.lifetime, claims, new Date())

  return (
    <div className="flex flex-col gap-6">
      {enrolled && <FormMessage state={{ message: `${member.fullName} enrolled with code ${member.code}.` }} />}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-ink p-5 text-ink-foreground">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold">{tier.name}</p>
          <p className="font-serif text-2xl font-semibold">{member.fullName}</p>
          <p className="ltr-num text-sm text-ink-foreground/70">{`${member.code} · ${member.phone}`}</p>
        </div>
        <dl className="ltr-num flex gap-8 text-right">
          <div>
            <dt className="text-xs text-ink-foreground/60">Available</dt>
            <dd className="text-2xl font-semibold text-gold">{formatPoints(member.available)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-foreground/60">Lifetime</dt>
            <dd className="text-2xl font-semibold">{formatPoints(member.lifetime)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-foreground/60">Spendable</dt>
            <dd className="text-2xl font-semibold">{formatPoints(redeemablePoints(member.available))}</dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Record a sale">
          <SaleForm key={member.id} memberId={member.id} available={member.available} />
        </Panel>
        <Panel title="Benefits">
          <BenefitPanel memberId={member.id} benefits={benefits} />
        </Panel>
      </div>

      <Panel title="Recent activity">
        {transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No transactions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">When</th>
                  <th className="py-2 pr-4 font-medium">Receipt</th>
                  <th className="py-2 pr-4 text-right font-medium">Total</th>
                  <th className="py-2 pr-4 text-right font-medium">Credit</th>
                  <th className="py-2 text-right font-medium">Points</th>
                </tr>
              </thead>
              <tbody className="ltr-num divide-y divide-border">
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-2 pr-4">{timeFmt.format(new Date(tx.createdAt))}</td>
                    <td className="py-2 pr-4">
                      {tx.kind === 'reversal' ? 'Reversal' : tx.receiptNo}
                      {tx.reversedById && <span className="ml-1 text-xs text-muted-foreground">(reversed)</span>}
                    </td>
                    <td className="py-2 pr-4 text-right">{formatMvr(tx.saleTotal)}</td>
                    <td className="py-2 pr-4 text-right">{formatMvr(tx.credit)}</td>
                    <td className="py-2 text-right">{formatPoints(tx.earned)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  )
}
