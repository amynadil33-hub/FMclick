/**
 * FM CLICK Rewards rules.
 *
 * All point values are integers in hundredths of a point and all money values
 * are integers in laari (1/100 MVR). Because 1 point = MVR 1, one hundredth of
 * a point is worth exactly one laari, which keeps redemption math exact.
 */

export type TierId = 'member' | 'cat1' | 'cat2' | 'cat3'
export type BenefitKind =
  | 'sample_cat1'
  | 'sample_cat2'
  | 'sample_cat3'
  | 'preorder'
  | 'birthday_gift'

export interface Tier {
  id: TierId
  name: string
  min: number
  /** Points earned per MVR 100 paid. */
  rate: number
  sample: { benefit: BenefitKind; size: string } | null
  perks: string[]
}

export const POINT = 100
/** The first 1,000 available points are permanently reserved and cannot be spent. */
export const REDEMPTION_MIN = 1000 * POINT
export const MAX_SALE = 1_000_000 * 100
export const MALDIVES_UTC_OFFSET_HOURS = 5

export const TIERS: Tier[] = [
  {
    id: 'member',
    name: 'Registered Member',
    min: 0,
    rate: 1,
    sample: null,
    perks: ['1 point per MVR 100 spent'],
  },
  {
    id: 'cat1',
    name: 'Category 1',
    min: 250 * POINT,
    rate: 1,
    sample: { benefit: 'sample_cat1', size: '2 ml' },
    perks: ['1 point per MVR 100 spent', 'One 2 ml branded perfume sample'],
  },
  {
    id: 'cat2',
    name: 'Category 2',
    min: 500 * POINT,
    rate: 1.5,
    sample: { benefit: 'sample_cat2', size: '5 ml' },
    perks: ['1.5 points per MVR 100 spent', 'One 5 ml branded perfume sample'],
  },
  {
    id: 'cat3',
    name: 'Category 3',
    min: 1000 * POINT,
    rate: 2,
    sample: { benefit: 'sample_cat3', size: '5 ml' },
    perks: [
      '2 points per MVR 100 spent',
      'One 5 ml branded perfume sample',
      'One free preorder opportunity per month',
      'One special birthday gift per year',
    ],
  },
]

export const BENEFITS: Record<
  BenefitKind,
  { label: string; tier: TierId; period: 'once' | 'month' | 'year' }
> = {
  sample_cat1: { label: '2 ml branded sample (Category 1)', tier: 'cat1', period: 'once' },
  sample_cat2: { label: '5 ml branded sample (Category 2)', tier: 'cat2', period: 'once' },
  sample_cat3: { label: '5 ml branded sample (Category 3)', tier: 'cat3', period: 'once' },
  preorder: { label: 'Free preorder (monthly)', tier: 'cat3', period: 'month' },
  birthday_gift: { label: 'Birthday gift (yearly)', tier: 'cat3', period: 'year' },
}

export const BENEFIT_KINDS = Object.keys(BENEFITS) as BenefitKind[]

export function getTier(id: TierId): Tier {
  return TIERS.find((t) => t.id === id) ?? TIERS[0]
}

export function tierFor(lifetime: number): Tier {
  let current = TIERS[0]
  for (const tier of TIERS) if (lifetime >= tier.min) current = tier
  return current
}

export function nextTier(lifetime: number): Tier | null {
  return TIERS.find((t) => t.min > lifetime) ?? null
}

export function tierProgress(lifetime: number) {
  const current = tierFor(lifetime)
  const next = nextTier(lifetime)
  if (!next) return { current, next: null, remaining: 0, percent: 100 }
  const span = next.min - current.min
  const percent = Math.min(100, Math.max(0, ((lifetime - current.min) / span) * 100))
  return { current, next, remaining: next.min - lifetime, percent }
}

export function redemptionGap(available: number): number {
  return Math.max(0, REDEMPTION_MIN - available)
}

export function canRedeem(available: number): boolean {
  return redeemablePoints(available) > 0
}

/** Points available to spend after preserving the locked 1,000-point base. */
export function redeemablePoints(available: number): number {
  return Math.max(0, available - REDEMPTION_MIN)
}

export function maxCredit(available: number, saleTotal: number): number {
  return Math.min(redeemablePoints(available), saleTotal)
}

/** Points (hundredths) earned on the cash paid, at the given tier. */
export function pointsEarned(cashDue: number, tier: Tier): number {
  return Math.floor((cashDue * tier.rate) / 100)
}

/** Parses an MVR amount typed by staff into laari. Returns null if invalid. */
export function parseMvr(input: string | number): number | null {
  const text = String(input).trim().replace(/,/g, '')
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null
  const [whole, frac = ''] = text.split('.')
  const value = Number(whole) * 100 + Number(frac.padEnd(2, '0'))
  return Number.isSafeInteger(value) ? value : null
}

export function formatPoints(hundredths: number): string {
  return (hundredths / POINT).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
}

export function formatMvr(laari: number): string {
  return `MVR ${(laari / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export interface SaleInput {
  lifetime: number
  available: number
  saleTotal: number
  credit: number
}

export interface SaleComputation {
  saleTotal: number
  credit: number
  cashDue: number
  earned: number
  tierAtSale: Tier
  tierAfter: Tier
  availableBefore: number
  availableAfter: number
  lifetimeBefore: number
  lifetimeAfter: number
  unlockedTiers: Tier[]
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: string }

export function computeSale(input: SaleInput): Result<SaleComputation> {
  const { lifetime, available, saleTotal, credit } = input
  if (!Number.isInteger(saleTotal) || saleTotal <= 0) {
    return { ok: false, error: 'Enter a sale total greater than MVR 0.' }
  }
  if (saleTotal > MAX_SALE) {
    return { ok: false, error: 'Sale total is above the MVR 1,000,000 limit.' }
  }
  if (!Number.isInteger(credit) || credit < 0) {
    return { ok: false, error: 'Store credit must be zero or a positive amount.' }
  }
  if (credit > 0 && !canRedeem(available)) {
    return {
      ok: false,
      error:
        available < REDEMPTION_MIN
          ? `${formatPoints(redemptionGap(available))} more points are needed to establish the locked 1,000-point balance. Only points above 1,000 can be used.`
          : 'The first 1,000 points stay locked. Earn additional points before using store credit.',
    }
  }
  const limit = maxCredit(available, saleTotal)
  if (credit > limit) {
    return {
      ok: false,
      error: `Store credit cannot exceed ${formatMvr(limit)} (the lesser of the sale total and the points above the locked 1,000-point balance).`,
    }
  }

  const cashDue = saleTotal - credit
  const tierAtSale = tierFor(lifetime)
  const earned = pointsEarned(cashDue, tierAtSale)
  const lifetimeAfter = lifetime + earned
  const availableAfter = available - credit + earned
  const tierAfter = tierFor(lifetimeAfter)

  return {
    ok: true,
    value: {
      saleTotal,
      credit,
      cashDue,
      earned,
      tierAtSale,
      tierAfter,
      availableBefore: available,
      availableAfter,
      lifetimeBefore: lifetime,
      lifetimeAfter,
      unlockedTiers: TIERS.filter((t) => t.min > lifetime && t.min <= lifetimeAfter),
    },
  }
}

export function computeReversal(
  member: { lifetime: number; available: number },
  sale: { earned: number; credit: number },
): Result<{ availableAfter: number; lifetimeAfter: number }> {
  const availableAfter = member.available - sale.earned + sale.credit
  const lifetimeAfter = member.lifetime - sale.earned
  if (availableAfter < 0) {
    return {
      ok: false,
      error:
        'The points from this sale have already been spent, so it cannot be reversed automatically.',
    }
  }
  if (lifetimeAfter < 0) return { ok: false, error: 'Reversal would make lifetime points negative.' }
  return { ok: true, value: { availableAfter, lifetimeAfter } }
}

/** Claim period key in Maldives time: 'once', 'YYYY-MM' or 'YYYY'. */
export function benefitPeriod(kind: BenefitKind, now: Date): string {
  const local = new Date(now.getTime() + MALDIVES_UTC_OFFSET_HOURS * 3600_000)
  const year = local.getUTCFullYear()
  const month = String(local.getUTCMonth() + 1).padStart(2, '0')
  const period = BENEFITS[kind].period
  if (period === 'month') return `${year}-${month}`
  if (period === 'year') return String(year)
  return 'once'
}

export interface ClaimRecord {
  benefit: BenefitKind
  period: string
  createdAt: string
}

export interface BenefitStatus {
  kind: BenefitKind
  label: string
  unlocked: boolean
  claimedThisPeriod: boolean
  available: boolean
  lastClaimedAt: string | null
}

export function benefitStatuses(
  lifetime: number,
  claims: ClaimRecord[],
  now: Date,
): BenefitStatus[] {
  return BENEFIT_KINDS.map((kind) => {
    const def = BENEFITS[kind]
    const unlocked = lifetime >= getTier(def.tier).min
    const period = benefitPeriod(kind, now)
    const mine = claims.filter((c) => c.benefit === kind)
    const claimedThisPeriod = mine.some((c) => c.period === period)
    const last = mine.map((c) => c.createdAt).sort().at(-1) ?? null
    return {
      kind,
      label: def.label,
      unlocked,
      claimedThisPeriod,
      available: unlocked && !claimedThisPeriod,
      lastClaimedAt: last,
    }
  })
}

export function checkClaim(
  kind: BenefitKind,
  lifetime: number,
  claims: ClaimRecord[],
  now: Date,
): Result<{ period: string }> {
  if (!(kind in BENEFITS)) return { ok: false, error: 'Unknown benefit.' }
  const def = BENEFITS[kind]
  if (lifetime < getTier(def.tier).min) {
    return { ok: false, error: `This benefit unlocks at ${getTier(def.tier).name}.` }
  }
  const period = benefitPeriod(kind, now)
  if (claims.some((c) => c.benefit === kind && c.period === period)) {
    const when =
      def.period === 'once' ? 'already' : def.period === 'month' ? 'already this month' : 'already this year'
    return { ok: false, error: `${def.label} has ${when} been claimed.` }
  }
  return { ok: true, value: { period } }
}

/** Normalises a Maldivian phone number to its 7-digit form. */
export function normalizePhone(input: string): string | null {
  let digits = String(input).replace(/\D/g, '')
  if (digits.length === 10 && digits.startsWith('960')) digits = digits.slice(3)
  return /^\d{7}$/.test(digits) ? digits : null
}

export function normalizeReceipt(input: string): string | null {
  const value = String(input).trim().toUpperCase()
  return /^[A-Z0-9][A-Z0-9/_-]{0,39}$/.test(value) ? value : null
}

export function normalizeMemberCode(input: string): string {
  return String(input).trim().toUpperCase()
}
