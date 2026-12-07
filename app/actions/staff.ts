'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { actorWithRole } from '@/lib/auth'
import { repo } from '@/lib/data'
import {
  BENEFITS,
  computeSale,
  normalizeReceipt,
  parseMvr,
  type BenefitKind,
} from '@/lib/loyalty/engine'
import type { FormState } from './auth'

export interface SaleState {
  error?: string
  step: 'edit' | 'confirm' | 'done'
  receiptNo?: string
  saleTotal?: number
  credit?: number
  cashDue?: number
  earned?: number
  tierAtSale?: string
  tierAfter?: string
  availableBefore?: number
  availableAfter?: number
  lifetimeAfter?: number
  unlocked?: string[]
  nonce?: number
}

export async function processSale(prev: SaleState, formData: FormData): Promise<SaleState> {
  const actor = await actorWithRole(['staff', 'admin'])
  if (!actor) return { step: 'edit', error: 'Not authorised.' }

  const intent = String(formData.get('intent'))
  if (intent === 'reset') return { step: 'edit', nonce: Date.now() }

  const memberId = String(formData.get('memberId') ?? '')
  const receiptNo = normalizeReceipt(String(formData.get('receiptNo') ?? ''))
  const saleTotal = parseMvr(String(formData.get('saleTotal') ?? ''))
  const creditRaw = String(formData.get('credit') ?? '').trim()
  const credit = creditRaw === '' ? 0 : parseMvr(creditRaw)
  if (intent === 'edit') return { ...prev, step: 'edit', error: undefined }
  if (!receiptNo) return { step: 'edit', error: 'Enter a receipt number using letters, numbers, - / or _.' }
  if (saleTotal === null) return { step: 'edit', error: 'Enter the sale total in MVR, e.g. 850 or 850.50.' }
  if (credit === null) return { step: 'edit', error: 'Enter store credit in MVR, or leave it empty.' }

  const member = await repo.getMember(memberId)
  if (!member) return { step: 'edit', error: 'Member not found.' }

  if (intent === 'preview') {
    const sale = computeSale({ lifetime: member.lifetime, available: member.available, saleTotal, credit })
    if (!sale.ok) return { step: 'edit', error: sale.error }
    const v = sale.value
    return {
      step: 'confirm',
      receiptNo,
      saleTotal: v.saleTotal,
      credit: v.credit,
      cashDue: v.cashDue,
      earned: v.earned,
      tierAtSale: v.tierAtSale.name,
      tierAfter: v.tierAfter.name,
      availableBefore: v.availableBefore,
      availableAfter: v.availableAfter,
      lifetimeAfter: v.lifetimeAfter,
      unlocked: v.unlockedTiers.map((t) => t.name),
    }
  }

  const before = computeSale({ lifetime: member.lifetime, available: member.available, saleTotal, credit })
  const result = await repo.postSale({ memberId, receiptNo, saleTotal, credit }, actor)
  if (!result.ok) return { step: 'edit', error: result.error }
  revalidatePath('/staff')
  const tx = result.value
  return {
    step: 'done',
    receiptNo,
    saleTotal: tx.saleTotal,
    credit: tx.credit,
    cashDue: tx.cashDue,
    earned: tx.earned,
    availableAfter: tx.availableAfter,
    lifetimeAfter: tx.lifetimeAfter,
    unlocked: before.ok ? before.value.unlockedTiers.map((t) => t.name) : [],
  }
}

export async function claimBenefitAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await actorWithRole(['staff', 'admin'])
  if (!actor) return { error: 'Not authorised.' }
  const benefit = String(formData.get('benefit')) as BenefitKind
  if (!(benefit in BENEFITS)) return { error: 'Unknown benefit.' }
  const result = await repo.claimBenefit(
    { memberId: String(formData.get('memberId') ?? ''), benefit, note: String(formData.get('note') ?? '') || null },
    actor,
  )
  if (!result.ok) return { error: result.error }
  revalidatePath('/staff')
  return { message: `${BENEFITS[benefit].label} recorded.` }
}

export async function enrolMemberAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await actorWithRole(['staff', 'admin'])
  if (!actor) return { error: 'Not authorised.' }
  const result = await repo.enrolMember(
    {
      fullName: String(formData.get('fullName') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      email: String(formData.get('email') ?? '') || null,
      birthday: String(formData.get('birthday') ?? '') || null,
    },
    actor,
  )
  if (!result.ok) return { error: result.error }
  redirect(`/staff?member=${result.value.id}&enrolled=1`)
}
