import { ReverseForm } from '@/components/admin/admin-forms'
import { inputClass } from '@/components/forms'
import { repo } from '@/lib/data'
import { formatMvr, formatPoints } from '@/lib/loyalty/engine'

const timeFmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Indian/Maldives',
})

export default async function AdminTransactionsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  const query = (q ?? '').trim().slice(0, 60)
  const transactions = await repo.listTransactions({ query: query || undefined, limit: 100 })

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-serif text-3xl font-semibold">Transactions</h1>
      <form role="search" className="flex gap-2">
        <label htmlFor="tq" className="sr-only">
          Search transactions
        </label>
        <input id="tq" name="q" defaultValue={query} placeholder="Receipt, member code or name" className={inputClass} />
        <button type="submit" className="rounded-md bg-ink px-4 text-sm font-medium text-ink-foreground">
          Search
        </button>
      </form>

      <ul className="flex flex-col gap-3">
        {transactions.length === 0 && <li className="text-sm text-muted-foreground">No transactions found.</li>}
        {transactions.map((tx) => (
          <li key={tx.id} className="flex flex-col gap-3 rounded-md border border-border p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium">
                  {tx.kind === 'reversal' ? `Reversal · ${tx.reason ?? ''}` : `Receipt ${tx.receiptNo}`}
                  {tx.reversedById && <span className="ml-2 rounded bg-muted px-1.5 py-0.5 text-xs">reversed</span>}
                </p>
                <p className="ltr-num text-sm text-muted-foreground">
                  {`${tx.memberName} · ${tx.memberCode} · ${timeFmt.format(new Date(tx.createdAt))}${tx.staffName ? ` · by ${tx.staffName}` : ''}`}
                </p>
              </div>
              <dl className="ltr-num grid grid-cols-3 gap-4 text-right text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Total</dt>
                  <dd>{formatMvr(tx.saleTotal)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Credit</dt>
                  <dd>{formatMvr(tx.credit)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Points</dt>
                  <dd>{formatPoints(tx.earned)}</dd>
                </div>
              </dl>
            </div>
            {tx.kind === 'sale' && !tx.reversedById && <ReverseForm txId={tx.id} />}
          </li>
        ))}
      </ul>
    </div>
  )
}
