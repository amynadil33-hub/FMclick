/**
 * In-memory ledger used when Supabase is not connected. It applies the exact
 * same rules as the Postgres functions so the preview behaves like production.
 * Every record created here is sample data and is never persisted.
 */
import {
  POINT,
  checkClaim,
  computeReversal,
  computeSale,
  normalizeMemberCode,
  normalizePhone,
  normalizeReceipt,
  tierFor,
  type BenefitKind,
  type Result,
  type SaleComputation,
} from './engine.ts'
import type { Actor, BenefitClaim, LoyaltyTx, Member, MemberInput, Role } from './types.ts'

export interface DemoUser {
  id: string
  email: string
  name: string
  role: Role
}

export interface DemoDB {
  users: DemoUser[]
  members: Member[]
  transactions: LoyaltyTx[]
  claims: BenefitClaim[]
  linkAttempts: { userId: string; success: boolean; at: number }[]
  nextCode: number
  nextId: number
}

function id(db: DemoDB, prefix: string) {
  db.nextId += 1
  return `${prefix}_${db.nextId}`
}

function validateMemberInput(input: MemberInput): Result<Required<MemberInput>> {
  const fullName = String(input.fullName ?? '').trim().replace(/\s+/g, ' ')
  if (fullName.length < 2 || fullName.length > 80) {
    return { ok: false, error: 'Enter a full name between 2 and 80 characters.' }
  }
  const phone = normalizePhone(input.phone ?? '')
  if (!phone) return { ok: false, error: 'Enter a 7-digit Maldivian phone number.' }
  const email = input.email ? String(input.email).trim().toLowerCase() : null
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return { ok: false, error: 'Enter a valid email address.' }
  }
  const birthday = input.birthday ? String(input.birthday) : null
  if (birthday && !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) {
    return { ok: false, error: 'Enter the birthday as a valid date.' }
  }
  return { ok: true, value: { fullName, phone, email, birthday } }
}

function createMember(
  db: DemoDB,
  input: MemberInput,
  extra: { userId: string | null; channel: 'online' | 'store' },
): Result<Member> {
  const valid = validateMemberInput(input)
  if (!valid.ok) return valid
  if (db.members.some((m) => m.phone === valid.value.phone)) {
    return {
      ok: false,
      error: 'A membership already exists for this phone number. Link it instead of creating a new one.',
    }
  }
  const member: Member = {
    id: id(db, 'mem'),
    code: `FMC-${db.nextCode++}`,
    ...valid.value,
    lifetime: 0,
    available: 0,
    userId: extra.userId,
    channel: extra.channel,
    isDemo: true,
    createdAt: new Date().toISOString(),
  }
  db.members.push(member)
  return { ok: true, value: member }
}

export function dbEnrol(db: DemoDB, input: MemberInput): Result<Member> {
  return createMember(db, input, { userId: null, channel: 'store' })
}

export function dbRegister(db: DemoDB, userId: string, input: MemberInput): Result<Member> {
  const existing = db.members.find((m) => m.userId === userId)
  if (existing) return { ok: true, value: existing }
  return createMember(db, input, { userId, channel: 'online' })
}

export function dbLink(
  db: DemoDB,
  userId: string,
  code: string,
  phone: string,
  now = Date.now(),
): Result<Member> {
  if (db.members.some((m) => m.userId === userId)) {
    return { ok: false, error: 'Your account is already linked to a membership.' }
  }
  const recentFailures = db.linkAttempts.filter(
    (a) => a.userId === userId && !a.success && now - a.at < 3600_000,
  ).length
  if (recentFailures >= 5) {
    return { ok: false, error: 'Too many attempts. Please try again in an hour or ask our staff.' }
  }
  const normalizedPhone = normalizePhone(phone)
  const member = db.members.find(
    (m) =>
      m.code === normalizeMemberCode(code) && m.phone === normalizedPhone && m.userId === null,
  )
  db.linkAttempts.push({ userId, success: Boolean(member), at: now })
  if (!member) {
    return {
      ok: false,
      error: 'We could not match that member ID and phone number to an unlinked membership.',
    }
  }
  member.userId = userId
  return { ok: true, value: member }
}

export interface PostSaleInput {
  memberId: string
  receiptNo: string
  saleTotal: number
  credit: number
}

export function dbPostSale(
  db: DemoDB,
  input: PostSaleInput,
  actor: Actor,
): Result<{ tx: LoyaltyTx; member: Member; sale: SaleComputation }> {
  if (actor.role !== 'staff' && actor.role !== 'admin') return { ok: false, error: 'Not authorised.' }
  const receiptNo = normalizeReceipt(input.receiptNo)
  if (!receiptNo) {
    return { ok: false, error: 'Enter a receipt number using letters, numbers, - / or _.' }
  }
  if (db.transactions.some((t) => t.kind === 'sale' && t.receiptNo === receiptNo)) {
    return { ok: false, error: `Receipt ${receiptNo} has already been posted.` }
  }
  const member = db.members.find((m) => m.id === input.memberId)
  if (!member) return { ok: false, error: 'Member not found.' }

  const sale = computeSale({
    lifetime: member.lifetime,
    available: member.available,
    saleTotal: input.saleTotal,
    credit: input.credit,
  })
  if (!sale.ok) return sale

  member.available = sale.value.availableAfter
  member.lifetime = sale.value.lifetimeAfter
  const tx: LoyaltyTx = {
    id: id(db, 'tx'),
    memberId: member.id,
    memberCode: member.code,
    memberName: member.fullName,
    kind: 'sale',
    receiptNo,
    saleTotal: sale.value.saleTotal,
    credit: sale.value.credit,
    cashDue: sale.value.cashDue,
    earned: sale.value.earned,
    tierAtSale: sale.value.tierAtSale.id,
    availableAfter: member.available,
    lifetimeAfter: member.lifetime,
    reversesId: null,
    reversedById: null,
    reason: null,
    staffName: actor.name,
    createdAt: new Date().toISOString(),
  }
  db.transactions.unshift(tx)
  return { ok: true, value: { tx, member, sale: sale.value } }
}

export function dbClaimBenefit(
  db: DemoDB,
  input: { memberId: string; benefit: BenefitKind; note?: string | null },
  actor: Actor,
  now = new Date(),
): Result<BenefitClaim> {
  if (actor.role !== 'staff' && actor.role !== 'admin') return { ok: false, error: 'Not authorised.' }
  const member = db.members.find((m) => m.id === input.memberId)
  if (!member) return { ok: false, error: 'Member not found.' }
  const claims = db.claims.filter((c) => c.memberId === member.id)
  const check = checkClaim(input.benefit, member.lifetime, claims, now)
  if (!check.ok) return check
  const claim: BenefitClaim = {
    id: id(db, 'clm'),
    memberId: member.id,
    benefit: input.benefit,
    period: check.value.period,
    note: input.note?.trim().slice(0, 200) || null,
    staffName: actor.name,
    createdAt: now.toISOString(),
  }
  db.claims.unshift(claim)
  return { ok: true, value: claim }
}

export function dbReverse(
  db: DemoDB,
  input: { txId: string; reason: string },
  actor: Actor,
): Result<LoyaltyTx> {
  if (actor.role !== 'admin') return { ok: false, error: 'Only admins can reverse transactions.' }
  const reason = String(input.reason ?? '').trim()
  if (reason.length < 5 || reason.length > 300) {
    return { ok: false, error: 'Give a reason between 5 and 300 characters.' }
  }
  const original = db.transactions.find((t) => t.id === input.txId)
  if (!original || original.kind !== 'sale') return { ok: false, error: 'Sale not found.' }
  if (original.reversedById) return { ok: false, error: 'This sale has already been reversed.' }
  const member = db.members.find((m) => m.id === original.memberId)
  if (!member) return { ok: false, error: 'Member not found.' }

  const result = computeReversal(member, original)
  if (!result.ok) return result
  member.available = result.value.availableAfter
  member.lifetime = result.value.lifetimeAfter

  const reversal: LoyaltyTx = {
    ...original,
    id: id(db, 'tx'),
    kind: 'reversal',
    saleTotal: -original.saleTotal,
    credit: -original.credit,
    cashDue: -original.cashDue,
    earned: -original.earned,
    tierAtSale: tierFor(member.lifetime).id,
    availableAfter: member.available,
    lifetimeAfter: member.lifetime,
    reversesId: original.id,
    reversedById: null,
    reason,
    staffName: actor.name,
    createdAt: new Date().toISOString(),
  }
  original.reversedById = reversal.id
  db.transactions.unshift(reversal)
  return { ok: true, value: reversal }
}

export function createSeedDB(): DemoDB {
  const db: DemoDB = {
    users: [
      { id: 'usr_customer', email: 'aishath.demo@fmclick.mv', name: 'Aishath (Demo)', role: 'customer' },
      { id: 'usr_staff', email: 'staff.demo@fmclick.mv', name: 'Counter Staff (Demo)', role: 'staff' },
      { id: 'usr_admin', email: 'admin.demo@fmclick.mv', name: 'Owner (Demo)', role: 'admin' },
    ],
    members: [],
    transactions: [],
    claims: [],
    linkAttempts: [],
    nextCode: 1001,
    nextId: 0,
  }

  const seeds: { name: string; phone: string; lifetime: number; available: number; userId?: string; birthday?: string }[] = [
    { name: 'Aishath Demo', phone: '7770001', lifetime: 720, available: 720, userId: 'usr_customer', birthday: '1996-03-14' },
    { name: 'Ibrahim Demo', phone: '7770002', lifetime: 1250, available: 999 },
    { name: 'Mariyam Demo', phone: '7770003', lifetime: 1180, available: 1000, birthday: '1990-12-02' },
    { name: 'Hassan Demo', phone: '7770004', lifetime: 240, available: 240 },
    { name: 'Fathimath Demo', phone: '7770005', lifetime: 0, available: 0 },
  ]
  const day = 86_400_000
  seeds.forEach((s, index) => {
    const member: Member = {
      id: id(db, 'mem'),
      code: `FMC-${db.nextCode++}`,
      fullName: s.name,
      phone: s.phone,
      email: null,
      birthday: s.birthday ?? null,
      lifetime: s.lifetime * POINT,
      available: s.available * POINT,
      userId: s.userId ?? null,
      channel: s.userId ? 'online' : 'store',
      isDemo: true,
      createdAt: new Date(Date.now() - (120 - index * 10) * day).toISOString(),
    }
    db.members.push(member)
    if (s.lifetime > 0) {
      db.transactions.push({
        id: id(db, 'tx'),
        memberId: member.id,
        memberCode: member.code,
        memberName: member.fullName,
        kind: 'sale',
        receiptNo: `DEMO-${String(index + 1).padStart(4, '0')}`,
        saleTotal: s.lifetime * 100 * 100,
        credit: 0,
        cashDue: s.lifetime * 100 * 100,
        earned: s.lifetime * POINT,
        tierAtSale: 'member',
        availableAfter: s.lifetime * POINT,
        lifetimeAfter: s.lifetime * POINT,
        reversesId: null,
        reversedById: null,
        reason: 'Demo opening history',
        staffName: 'Demo import',
        createdAt: new Date(Date.now() - (60 - index * 5) * day).toISOString(),
      })
    }
  })

  const [aishath, ibrahim] = db.members
  const seedClaim = (memberId: string, benefit: BenefitKind) =>
    db.claims.push({
      id: id(db, 'clm'),
      memberId,
      benefit,
      period: 'once',
      note: 'Demo claim',
      staffName: 'Counter Staff (Demo)',
      createdAt: new Date(Date.now() - 20 * day).toISOString(),
    })
  seedClaim(aishath.id, 'sample_cat1')
  seedClaim(ibrahim.id, 'sample_cat1')
  seedClaim(ibrahim.id, 'sample_cat2')
  db.transactions.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return db
}
