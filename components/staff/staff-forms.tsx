'use client'

import { useActionState } from 'react'
import type { FormState } from '@/app/actions/auth'
import { claimBenefitAction, enrolMemberAction, processSale, type SaleState } from '@/app/actions/staff'
import { Field, FormMessage, SubmitButton, inputClass } from '@/components/forms'
import { REDEMPTION_MIN, formatMvr, formatPoints, redeemablePoints, type BenefitStatus } from '@/lib/loyalty/engine'

const toMvrInput = (laari?: number) => (laari === undefined ? '' : (laari / 100).toFixed(2))

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={`ltr-num ${strong ? 'text-lg font-semibold' : 'text-sm'}`}>{value}</dd>
    </div>
  )
}

export function SaleForm({ memberId, available }: { memberId: string; available: number }) {
  const [state, action] = useActionState<SaleState, FormData>(processSale, { step: 'edit' })
  const spendable = redeemablePoints(available)
  const redeemable = spendable > 0

  if (state.step === 'done') {
    return (
      <form action={action} className="flex flex-col gap-4">
        <FormMessage state={{ message: `Sale ${state.receiptNo} recorded.` }} />
        <dl className="divide-y divide-border">
          <Row label="Sale total" value={formatMvr(state.saleTotal ?? 0)} />
          <Row label="Store credit used" value={formatMvr(state.credit ?? 0)} />
          <Row label="Cash / card due" value={formatMvr(state.cashDue ?? 0)} strong />
          <Row label="Points earned" value={`+${formatPoints(state.earned ?? 0)}`} />
          <Row label="Available now" value={formatPoints(state.availableAfter ?? 0)} />
        </dl>
        {state.unlocked && state.unlocked.length > 0 && (
          <p className="rounded-md bg-gold/20 px-3 py-2 text-sm font-medium">{`Unlocked: ${state.unlocked.join(', ')}. Offer the new benefits below.`}</p>
        )}
        <SubmitButton name="intent" value="reset" variant="outline">
          Start a new sale
        </SubmitButton>
      </form>
    )
  }

  if (state.step === 'confirm') {
    return (
      <form action={action} className="flex flex-col gap-4">
        <input type="hidden" name="memberId" value={memberId} />
        <input type="hidden" name="receiptNo" value={state.receiptNo} />
        <input type="hidden" name="saleTotal" value={toMvrInput(state.saleTotal)} />
        <input type="hidden" name="credit" value={toMvrInput(state.credit)} />
        <p className="text-sm font-medium">{`Confirm receipt ${state.receiptNo}`}</p>
        <dl className="divide-y divide-border">
          <Row label="Sale total" value={formatMvr(state.saleTotal ?? 0)} />
          <Row label="Store credit" value={`− ${formatMvr(state.credit ?? 0)}`} />
          <Row label="Collect cash / card" value={formatMvr(state.cashDue ?? 0)} strong />
          <Row label={`Points earned (${state.tierAtSale})`} value={`+${formatPoints(state.earned ?? 0)}`} />
          <Row label="Available after" value={formatPoints(state.availableAfter ?? 0)} />
        </dl>
        {state.unlocked && state.unlocked.length > 0 && (
          <p className="text-sm text-bronze">{`This sale unlocks ${state.unlocked.join(', ')}.`}</p>
        )}
        <div className="flex flex-wrap gap-2">
          <SubmitButton name="intent" value="confirm" pendingLabel="Recording">
            Confirm and record
          </SubmitButton>
          <SubmitButton name="intent" value="edit" variant="outline">
            Edit
          </SubmitButton>
        </div>
      </form>
    )
  }

  return (
    <form key={state.nonce} action={action} className="flex flex-col gap-4">
      <input type="hidden" name="memberId" value={memberId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Receipt number" htmlFor="receiptNo">
          <input id="receiptNo" name="receiptNo" required defaultValue={state.receiptNo} className={`${inputClass} ltr-num uppercase`} />
        </Field>
        <Field label="Sale total (MVR)" htmlFor="saleTotal">
          <input
            id="saleTotal"
            name="saleTotal"
            inputMode="decimal"
            required
            defaultValue={toMvrInput(state.saleTotal)}
            className={`${inputClass} ltr-num`}
          />
        </Field>
      </div>
      <Field
        label="Store credit to use (MVR)"
        htmlFor="credit"
        hint={
          redeemable
            ? `Up to ${formatMvr(spendable)} can be used. The first 1,000 points remain locked.`
            : available >= REDEMPTION_MIN
              ? 'The first 1,000 points remain locked. Earn additional points to use as credit.'
              : 'Build a 1,000-point locked balance first. Only additional points can be used.'
        }
      >
        <input
          id="credit"
          name="credit"
          inputMode="decimal"
          disabled={!redeemable}
          defaultValue={redeemable ? toMvrInput(state.credit || undefined) : ''}
          className={`${inputClass} ltr-num disabled:opacity-50`}
        />
      </Field>
      <FormMessage state={state} />
      <SubmitButton name="intent" value="preview" pendingLabel="Calculating">
        Review sale
      </SubmitButton>
    </form>
  )
}

function ClaimButton({ memberId, benefit }: { memberId: string; benefit: BenefitStatus }) {
  const [state, action] = useActionState<FormState, FormData>(claimBenefitAction, {})
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="memberId" value={memberId} />
      <input type="hidden" name="benefit" value={benefit.kind} />
      <SubmitButton variant="outline" pendingLabel="Recording" className="justify-start py-2 text-left">
        {`Give: ${benefit.label}`}
      </SubmitButton>
      <FormMessage state={state} />
    </form>
  )
}

export function BenefitPanel({ memberId, benefits }: { memberId: string; benefits: BenefitStatus[] }) {
  const ready = benefits.filter((b) => b.available)
  const rest = benefits.filter((b) => !b.available)
  return (
    <div className="flex flex-col gap-3">
      {ready.length === 0 && <p className="text-sm text-muted-foreground">No benefits to hand out right now.</p>}
      {ready.map((b) => (
        <ClaimButton key={b.kind} memberId={memberId} benefit={b} />
      ))}
      {rest.length > 0 && (
        <ul className="flex flex-col gap-1 text-xs text-muted-foreground">
          {rest.map((b) => (
            <li key={b.kind}>{`${b.label}: ${b.unlocked ? 'already given' : 'locked'}`}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function EnrolForm() {
  const [state, action] = useActionState<FormState, FormData>(enrolMemberAction, {})
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" htmlFor="enrol-name">
        <input id="enrol-name" name="fullName" required maxLength={80} className={inputClass} />
      </Field>
      <Field label="Mobile number" htmlFor="enrol-phone" hint="7 digits.">
        <input id="enrol-phone" name="phone" type="tel" inputMode="numeric" required className={`${inputClass} ltr-num`} />
      </Field>
      <Field label="Email (optional)" htmlFor="enrol-email">
        <input id="enrol-email" name="email" type="email" className={inputClass} />
      </Field>
      <Field label="Birthday (optional)" htmlFor="enrol-birthday">
        <input id="enrol-birthday" name="birthday" type="date" className={inputClass} />
      </Field>
      <div className="flex flex-col gap-3 sm:col-span-2">
        <FormMessage state={state} />
        <SubmitButton pendingLabel="Enrolling" className="self-start">
          Enrol member
        </SubmitButton>
      </div>
    </form>
  )
}
