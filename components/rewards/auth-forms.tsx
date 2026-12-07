'use client'

import { useActionState } from 'react'
import { linkExistingMembership, joinRewards } from '@/app/actions/rewards'
import { signIn, signUp, type FormState } from '@/app/actions/auth'
import { Field, FormMessage, SubmitButton, inputClass } from '@/components/forms'

const initial: FormState = {}

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(signIn, initial)
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <Field label="Email" htmlFor="email">
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </Field>
      <Field label="Password" htmlFor="password">
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton pendingLabel="Signing in">Sign in</SubmitButton>
    </form>
  )
}

export function RegisterForm() {
  const [state, action] = useActionState(signUp, initial)
  if (state.message) return <FormMessage state={state} />
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Full name" htmlFor="fullName">
        <input id="fullName" name="fullName" autoComplete="name" required maxLength={80} className={inputClass} />
      </Field>
      <Field label="Email" htmlFor="email">
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </Field>
      <Field label="Password" htmlFor="password" hint="At least 8 characters.">
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className={inputClass} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton pendingLabel="Creating account">Create account</SubmitButton>
    </form>
  )
}

export function JoinForm({ defaultName }: { defaultName: string }) {
  const [state, action] = useActionState(joinRewards, initial)
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Full name" htmlFor="join-name">
        <input id="join-name" name="fullName" defaultValue={defaultName} required maxLength={80} className={inputClass} />
      </Field>
      <Field label="Mobile number" htmlFor="join-phone" hint="7-digit Maldivian number, e.g. 7771234.">
        <input id="join-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" required className={`${inputClass} ltr-num`} />
      </Field>
      <Field label="Birthday (optional)" htmlFor="join-birthday" hint="Used for the Category 3 birthday gift.">
        <input id="join-birthday" name="birthday" type="date" className={inputClass} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton pendingLabel="Joining">Join FM CLICK Rewards</SubmitButton>
    </form>
  )
}

export function LinkForm() {
  const [state, action] = useActionState(linkExistingMembership, initial)
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Membership code" htmlFor="link-code" hint="Printed on your in-store receipt, e.g. FMC-1004.">
        <input id="link-code" name="code" required autoCapitalize="characters" className={`${inputClass} ltr-num uppercase`} />
      </Field>
      <Field label="Mobile number used in store" htmlFor="link-phone">
        <input id="link-phone" name="phone" type="tel" inputMode="numeric" required className={`${inputClass} ltr-num`} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton variant="outline" pendingLabel="Linking">
        Link my membership
      </SubmitButton>
    </form>
  )
}
