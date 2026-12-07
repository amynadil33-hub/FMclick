import type { BenefitKind, TierId } from './engine.ts'

export type Role = 'customer' | 'staff' | 'admin'

export interface Actor {
  id: string
  name: string
  role: Role
}

export interface Member {
  id: string
  code: string
  fullName: string
  phone: string
  email: string | null
  birthday: string | null
  /** Lifetime qualifying points, in hundredths. */
  lifetime: number
  /** Spendable points, in hundredths. */
  available: number
  userId: string | null
  channel: 'online' | 'store'
  isDemo: boolean
  createdAt: string
}

export interface LoyaltyTx {
  id: string
  memberId: string
  memberCode: string
  memberName: string
  kind: 'sale' | 'reversal'
  receiptNo: string | null
  saleTotal: number
  credit: number
  cashDue: number
  earned: number
  tierAtSale: TierId
  availableAfter: number
  lifetimeAfter: number
  reversesId: string | null
  reversedById: string | null
  reason: string | null
  staffName: string | null
  createdAt: string
}

export interface BenefitClaim {
  id: string
  memberId: string
  benefit: BenefitKind
  period: string
  note: string | null
  staffName: string | null
  createdAt: string
}

export interface MemberInput {
  fullName: string
  phone: string
  email?: string | null
  birthday?: string | null
}
