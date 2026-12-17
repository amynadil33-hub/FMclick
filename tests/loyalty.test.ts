import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  POINT,
  computeSale,
  parseMvr,
  tierFor,
  type BenefitKind,
} from '../lib/loyalty/engine.ts'
import {
  createSeedDB,
  dbClaimBenefit,
  dbLink,
  dbPostSale,
  dbRegister,
  dbReverse,
  dbEnrol,
  type DemoDB,
} from '../lib/loyalty/demo-db.ts'
import type { Actor } from '../lib/loyalty/types.ts'

const staff: Actor = { id: 'usr_staff', name: 'Test Staff', role: 'staff' }
const admin: Actor = { id: 'usr_admin', name: 'Test Admin', role: 'admin' }
const customer: Actor = { id: 'usr_customer', name: 'Customer', role: 'customer' }

const byName = (db: DemoDB, name: string) => db.members.find((m) => m.fullName === name)!
const mvr = (value: string) => parseMvr(value)!

describe('FM CLICK Rewards', () => {
  it('registers a new customer as a Registered Member with zero points', () => {
    const db = createSeedDB()
    const result = dbRegister(db, 'usr_new', { fullName: 'New Customer', phone: '+960 777 1234' })
    assert.ok(result.ok)
    assert.equal(result.value.phone, '7771234')
    assert.equal(result.value.lifetime, 0)
    assert.equal(result.value.available, 0)
    assert.equal(tierFor(result.value.lifetime).id, 'member')
    assert.equal(result.value.userId, 'usr_new')
  })

  it('moves a member into a higher tier after a staff sale and reports the unlock', () => {
    const db = createSeedDB()
    const hassan = byName(db, 'Hassan Demo')
    assert.equal(tierFor(hassan.lifetime).id, 'member')
    const result = dbPostSale(
      db,
      { memberId: hassan.id, receiptNo: 'R-1001', saleTotal: mvr('1000'), credit: 0 },
      staff,
    )
    assert.ok(result.ok)
    assert.equal(result.value.sale.earned, 10 * POINT)
    assert.equal(result.value.member.lifetime, 250 * POINT)
    assert.equal(result.value.sale.tierAfter.id, 'cat1')
    assert.deepEqual(result.value.sale.unlockedTiers.map((t) => t.id), ['cat1'])
  })

  it('applies the tier held at the start of the sale, not the one it unlocks', () => {
    const db = createSeedDB()
    const member = byName(db, 'Aishath Demo')
    member.lifetime = 990 * POINT
    const result = dbPostSale(
      db,
      { memberId: member.id, receiptNo: 'R-2001', saleTotal: mvr('1000'), credit: 0 },
      staff,
    )
    assert.ok(result.ok)
    assert.equal(result.value.sale.tierAtSale.id, 'cat2')
    assert.equal(result.value.sale.earned, 15 * POINT)
    assert.equal(result.value.sale.tierAfter.id, 'cat3')
  })

  it('preserves fractional points', () => {
    const sale = computeSale({ lifetime: 600 * POINT, available: 0, saleTotal: mvr('150.50'), credit: 0 })
    assert.ok(sale.ok)
    assert.equal(sale.value.earned, 225)
  })

  it('blocks redemption with 999 available points', () => {
    const db = createSeedDB()
    const ibrahim = byName(db, 'Ibrahim Demo')
    assert.equal(ibrahim.available, 999 * POINT)
    const result = dbPostSale(
      db,
      { memberId: ibrahim.id, receiptNo: 'R-3001', saleTotal: mvr('500'), credit: mvr('1') },
      staff,
    )
    assert.equal(result.ok, false)
    if (!result.ok) assert.match(result.error, /1 more points are needed/)
    assert.equal(ibrahim.available, 999 * POINT)
  })

  it('keeps the first 1,000 points locked and allows only additional points to be spent', () => {
    const db = createSeedDB()
    const mariyam = byName(db, 'Mariyam Demo')
    assert.equal(tierFor(mariyam.lifetime).id, 'cat3')
    mariyam.available = 1200 * POINT
    const result = dbPostSale(
      db,
      { memberId: mariyam.id, receiptNo: 'R-4001', saleTotal: mvr('1000'), credit: mvr('200') },
      staff,
    )
    assert.ok(result.ok)
    assert.equal(result.value.sale.credit, 200 * POINT)
    assert.equal(result.value.sale.cashDue, mvr('800'))
    assert.equal(result.value.sale.earned, 16 * POINT)
    assert.equal(result.value.member.available, 1016 * POINT)
    assert.equal(tierFor(result.value.member.lifetime).id, 'cat3')
  })

  it('does not allow the locked 1,000-point balance itself to be spent', () => {
    const sale = computeSale({ lifetime: 1000 * POINT, available: 1000 * POINT, saleTotal: mvr('100'), credit: mvr('1') })
    assert.equal(sale.ok, false)
    if (!sale.ok) assert.match(sale.error, /first 1,000 points stay locked/)
  })

  it('caps credit at the lesser of the sale total and points above the locked balance', () => {
    const sale = computeSale({ lifetime: 0, available: 1200 * POINT, saleTotal: mvr('800'), credit: mvr('900') })
    assert.equal(sale.ok, false)
  })

  it('blocks a second claim of the same tier sample', () => {
    const db = createSeedDB()
    const aishath = byName(db, 'Aishath Demo')
    const benefit: BenefitKind = 'sample_cat2'
    const first = dbClaimBenefit(db, { memberId: aishath.id, benefit }, staff)
    assert.ok(first.ok)
    const second = dbClaimBenefit(db, { memberId: aishath.id, benefit }, staff)
    assert.equal(second.ok, false)
    const locked = dbClaimBenefit(db, { memberId: aishath.id, benefit: 'sample_cat3' }, staff)
    assert.equal(locked.ok, false)
  })

  it('allows one preorder per month and one birthday gift per year for Category 3', () => {
    const db = createSeedDB()
    const ibrahim = byName(db, 'Ibrahim Demo')
    const dec = new Date('2026-12-07T10:00:00Z')
    const jan = new Date('2027-01-03T10:00:00Z')
    assert.ok(dbClaimBenefit(db, { memberId: ibrahim.id, benefit: 'preorder' }, staff, dec).ok)
    assert.equal(dbClaimBenefit(db, { memberId: ibrahim.id, benefit: 'preorder' }, staff, dec).ok, false)
    assert.ok(dbClaimBenefit(db, { memberId: ibrahim.id, benefit: 'preorder' }, staff, jan).ok)
    assert.ok(dbClaimBenefit(db, { memberId: ibrahim.id, benefit: 'birthday_gift' }, staff, dec).ok)
    assert.equal(dbClaimBenefit(db, { memberId: ibrahim.id, benefit: 'birthday_gift' }, staff, dec).ok, false)
  })

  it('rejects duplicate receipts, including different casing', () => {
    const db = createSeedDB()
    const hassan = byName(db, 'Hassan Demo')
    assert.ok(dbPostSale(db, { memberId: hassan.id, receiptNo: 'inv-77', saleTotal: mvr('100'), credit: 0 }, staff).ok)
    const again = dbPostSale(db, { memberId: hassan.id, receiptNo: 'INV-77', saleTotal: mvr('100'), credit: 0 }, staff)
    assert.equal(again.ok, false)
  })

  it('reverses a sale once, restoring credit and removing earned points', () => {
    const db = createSeedDB()
    const hassan = byName(db, 'Hassan Demo')
    const sale = dbPostSale(db, { memberId: hassan.id, receiptNo: 'R-5001', saleTotal: mvr('1000'), credit: 0 }, staff)
    assert.ok(sale.ok)
    assert.equal(dbReverse(db, { txId: sale.value.tx.id, reason: 'Wrong member' }, staff).ok, false)
    const reversal = dbReverse(db, { txId: sale.value.tx.id, reason: 'Wrong member selected' }, admin)
    assert.ok(reversal.ok)
    assert.equal(hassan.lifetime, 240 * POINT)
    assert.equal(hassan.available, 240 * POINT)
    assert.equal(dbReverse(db, { txId: sale.value.tx.id, reason: 'Second attempt' }, admin).ok, false)
  })

  it('only lets staff post sales and links in-store memberships by ID + phone', () => {
    const db = createSeedDB()
    const enrolled = dbEnrol(db, { fullName: 'Walk In', phone: '7779999' })
    assert.ok(enrolled.ok)
    assert.equal(
      dbPostSale(db, { memberId: enrolled.value.id, receiptNo: 'R-6001', saleTotal: 100, credit: 0 }, customer).ok,
      false,
    )
    assert.equal(dbLink(db, 'usr_walkin', enrolled.value.code, '7770000').ok, false)
    const linked = dbLink(db, 'usr_walkin', enrolled.value.code.toLowerCase(), '7779999')
    assert.ok(linked.ok)
    assert.equal(dbLink(db, 'usr_other', enrolled.value.code, '7779999').ok, false)
  })
})
