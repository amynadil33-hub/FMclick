import { RoleForm } from '@/components/admin/admin-forms'
import { repo } from '@/lib/data'
import { BENEFITS, BENEFIT_KINDS, formatPoints } from '@/lib/loyalty/engine'

export default async function AdminOverview() {
  const [stats, staff] = await Promise.all([repo.getStats(), repo.listStaff()])
  const figures = [
    { label: 'Members', value: stats.members.toLocaleString('en-US') },
    { label: 'Points issued', value: formatPoints(stats.pointsIssued) },
    { label: 'Points redeemed', value: formatPoints(stats.pointsRedeemed) },
    { label: 'Outstanding points', value: formatPoints(stats.outstanding) },
  ]

  return (
    <div className="flex flex-col gap-8">
      <h1 className="font-serif text-3xl font-semibold">Overview</h1>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-4">
        {figures.map((f) => (
          <div key={f.label} className="flex flex-col gap-1 bg-card p-5">
            <dt className="text-sm text-muted-foreground">{f.label}</dt>
            <dd className="ltr-num font-serif text-3xl font-semibold">{f.value}</dd>
          </div>
        ))}
      </dl>

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-xl font-semibold">Benefits handed out</h2>
        <ul className="divide-y divide-border rounded-md border border-border">
          {BENEFIT_KINDS.map((k) => (
            <li key={k} className="flex justify-between px-4 py-2.5 text-sm">
              <span>{BENEFITS[k].label}</span>
              <span className="ltr-num font-medium">{stats.claims[k] ?? 0}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-xl font-semibold">Staff and admins</h2>
        <ul className="divide-y divide-border rounded-md border border-border">
          {staff.length === 0 && <li className="px-4 py-3 text-sm text-muted-foreground">No staff accounts yet.</li>}
          {staff.map((s) => (
            <li key={s.id} className="flex flex-wrap justify-between gap-2 px-4 py-2.5 text-sm">
              <span>{s.name ?? s.email}</span>
              <span className="text-muted-foreground">{`${s.email} · ${s.role}`}</span>
            </li>
          ))}
        </ul>
        <RoleForm />
      </section>
    </div>
  )
}
