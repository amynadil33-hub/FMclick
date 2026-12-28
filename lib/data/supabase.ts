import 'server-only'
import { DEFAULT_SETTINGS, type GalleryImage, type Service, type SiteSettings } from '@/lib/content'
import { BENEFIT_KINDS, type BenefitKind, type Result, type TierId } from '@/lib/loyalty/engine'
import type { BenefitClaim, LoyaltyTx, Member, Role } from '@/lib/loyalty/types'
import type { Product } from '@/lib/products'
import { createClient } from '@/lib/supabase/server'
import type { Repo, StaffUser } from './types'

const toHundredths = (v: unknown) => Math.round(Number(v ?? 0) * 100)
const fromHundredths = (v: number) => (v / 100).toFixed(2)

const ERRORS: Record<string, string> = {
  not_authorized: 'Not authorised.',
  invalid_phone: 'Enter a 7-digit Maldivian phone number.',
  phone_exists: 'A membership already exists for this phone number. Link it instead of creating a new one.',
  invalid_receipt: 'Enter a receipt number using letters, numbers, - / or _.',
  invalid_total: 'Enter a sale total greater than MVR 0.',
  invalid_credit: 'Enter a valid credit amount.',
  member_not_found: 'Member not found.',
  redemption_locked: 'The first 1,000 points stay locked. Only additional points can be used.',
  credit_exceeds_limit: 'Credit cannot exceed the sale total or the points above the locked 1,000-point balance.',
  duplicate_receipt: 'That receipt number has already been posted.',
  invalid_reason: 'Give a reason between 5 and 300 characters.',
  tx_not_found: 'Sale not found.',
  already_reversed: 'This sale has already been reversed.',
  points_already_spent: 'These points have already been spent, so the sale cannot be reversed.',
  unknown_benefit: 'Unknown benefit.',
  benefit_locked: 'This member has not reached the tier for that benefit yet.',
  already_claimed: 'This benefit has already been claimed for the current period.',
  invalid_role: 'Choose a valid role.',
  cannot_change_own_role: 'You cannot change your own role.',
}

function fail(error: { message?: string } | null | undefined): { ok: false; error: string } {
  const message = error?.message ?? ''
  const key = Object.keys(ERRORS).find((k) => message.includes(k))
  if (!key) console.error('[fmclick] supabase error', message)
  return { ok: false, error: key ? ERRORS[key] : 'Something went wrong. Please try again.' }
}

type Row = Record<string, unknown>

function mapMember(r: Row): Member {
  return {
    id: String(r.id),
    code: String(r.member_code),
    fullName: String(r.full_name),
    phone: String(r.phone),
    email: (r.email as string) ?? null,
    birthday: (r.birthday as string) ?? null,
    lifetime: toHundredths(r.lifetime_points),
    available: toHundredths(r.available_points),
    userId: (r.user_id as string) ?? null,
    channel: r.enrolled_channel === 'online' ? 'online' : 'store',
    isDemo: Boolean(r.is_demo),
    createdAt: String(r.created_at),
  }
}

function mapTx(r: Row, reversedIds: Map<string, string>): LoyaltyTx {
  const member = (r.members as Row | null) ?? {}
  return {
    id: String(r.id),
    memberId: String(r.member_id),
    memberCode: String(member.member_code ?? ''),
    memberName: String(member.full_name ?? ''),
    kind: r.kind === 'reversal' ? 'reversal' : 'sale',
    receiptNo: (r.receipt_no as string) ?? null,
    saleTotal: toHundredths(r.sale_total),
    credit: toHundredths(r.credit_used),
    cashDue: toHundredths(r.cash_due),
    earned: toHundredths(r.points_earned),
    tierAtSale: r.tier_at_sale as TierId,
    availableAfter: toHundredths(r.available_after),
    lifetimeAfter: toHundredths(r.lifetime_after),
    reversesId: (r.reverses_id as string) ?? null,
    reversedById: reversedIds.get(String(r.id)) ?? null,
    reason: (r.reason as string) ?? null,
    staffName: (r.staff_name as string) ?? null,
    createdAt: String(r.created_at),
  }
}

function mapClaim(r: Row): BenefitClaim {
  return {
    id: String(r.id),
    memberId: String(r.member_id),
    benefit: r.benefit as BenefitKind,
    period: String(r.period),
    note: (r.note as string) ?? null,
    staffName: (r.staff_name as string) ?? null,
    createdAt: String(r.created_at),
  }
}

const TX_SELECT = '*, members(member_code, full_name)'
const ok = { ok: true as const, value: null }

async function fetchTxById(id: string): Promise<LoyaltyTx | null> {
  const supabase = await createClient()
  const { data } = await supabase.from('loyalty_transactions').select(TX_SELECT).eq('id', id).maybeSingle()
  return data ? mapTx(data, new Map()) : null
}

export const supabaseRepo: Repo = {
  async getSettings() {
    const supabase = await createClient()
    const { data } = await supabase.from('site_settings').select('key, value')
    const settings: SiteSettings = { ...DEFAULT_SETTINGS }
    for (const row of data ?? []) {
      if (row.key === 'contact' && row.value && typeof row.value === 'object') Object.assign(settings, row.value)
      if (row.key === 'loyaltyDhivehi' && typeof row.value === 'string') settings.loyaltyDhivehi = row.value
    }
    return settings
  },
  async updateSettings(patch) {
    const supabase = await createClient()
    const current = await this.getSettings()
    const { loyaltyDhivehi, ...contact } = { ...current, ...patch }
    const { error } = await supabase.from('site_settings').upsert([
      { key: 'contact', value: contact, updated_at: new Date().toISOString() },
      { key: 'loyaltyDhivehi', value: loyaltyDhivehi, updated_at: new Date().toISOString() },
    ])
    return error ? fail(error) : ok
  },
  async listServices() {
    const supabase = await createClient()
    const { data } = await supabase.from('services').select('*').order('sort_order')
    return (data ?? []).map<Service>((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      summary: r.summary,
      sortOrder: r.sort_order,
    }))
  },
  async updateService(id, patch) {
    const supabase = await createClient()
    const { error } = await supabase.from('services').update(patch).eq('id', id)
    return error ? fail(error) : ok
  },
  async listGallery() {
    const supabase = await createClient()
    const { data } = await supabase.from('gallery_images').select('*').order('sort_order')
    return (data ?? []).map<GalleryImage>((r) => ({
      id: r.id,
      title: r.title,
      caption: r.caption,
      alt: r.alt,
      category: r.category,
      imageUrl: r.image_url,
      storagePath: r.storage_path,
      sortOrder: r.sort_order,
    }))
  },
  async addGalleryImage(input, file) {
    const supabase = await createClient()
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
    const path = `${crypto.randomUUID()}.${ext}`
    const upload = await supabase.storage.from('gallery').upload(path, file, { contentType: file.type })
    if (upload.error) return fail(upload.error)
    const { data: pub } = supabase.storage.from('gallery').getPublicUrl(path)
    const { data: last } = await supabase
      .from('gallery_images')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle()
    const { error } = await supabase.from('gallery_images').insert({
      ...input,
      image_url: pub.publicUrl,
      storage_path: path,
      sort_order: (last?.sort_order ?? 0) + 1,
    })
    if (error) {
      await supabase.storage.from('gallery').remove([path])
      return fail(error)
    }
    return ok
  },
  async updateGalleryImage(id, input) {
    const supabase = await createClient()
    const { error } = await supabase.from('gallery_images').update(input).eq('id', id)
    return error ? fail(error) : ok
  },
  async moveGalleryImage(id, direction) {
    const images = await this.listGallery()
    const index = images.findIndex((g) => g.id === id)
    const swap = images[index + direction]
    if (index < 0 || !swap) return ok
    const supabase = await createClient()
    const current = images[index]
    const a = await supabase.from('gallery_images').update({ sort_order: swap.sortOrder }).eq('id', current.id)
    if (a.error) return fail(a.error)
    const b = await supabase.from('gallery_images').update({ sort_order: current.sortOrder }).eq('id', swap.id)
    return b.error ? fail(b.error) : ok
  },
  async deleteGalleryImage(id) {
    const supabase = await createClient()
    const { data } = await supabase.from('gallery_images').select('storage_path').eq('id', id).maybeSingle()
    const { error } = await supabase.from('gallery_images').delete().eq('id', id)
    if (error) return fail(error)
    if (data?.storage_path) await supabase.storage.from('gallery').remove([data.storage_path])
    return ok
  },
  async listProducts(includeInactive = false) {
    const supabase = await createClient()
    let request = supabase.from('products').select('*').order('sort_order')
    if (!includeInactive) request = request.eq('is_active', true)
    const { data } = await request
    return (data ?? []).map<Product>((r) => ({
      id: r.id,
      brand: r.brand,
      name: r.name,
      detail: r.detail,
      price: Number(r.price_mvr),
      imageUrl: r.image_url,
      storagePath: r.storage_path,
      isActive: r.is_active,
      isOutOfStock: r.is_out_of_stock === true,
      sortOrder: r.sort_order,
    }))
  },
  async addProduct(input, file) {
    const supabase = await createClient()
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
    const path = `products/${crypto.randomUUID()}.${ext}`
    const upload = await supabase.storage.from('gallery').upload(path, file, { contentType: file.type })
    if (upload.error) return fail(upload.error)
    const { data: pub } = supabase.storage.from('gallery').getPublicUrl(path)
    const { data: last } = await supabase
      .from('products')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle()
    const { error } = await supabase.from('products').insert({
      brand: input.brand,
      name: input.name,
      detail: input.detail,
      price_mvr: input.price,
      is_active: input.isActive,
      is_out_of_stock: input.isOutOfStock,
      image_url: pub.publicUrl,
      storage_path: path,
      sort_order: (last?.sort_order ?? 0) + 1,
    })
    if (error) {
      await supabase.storage.from('gallery').remove([path])
      return fail(error)
    }
    return ok
  },
  async updateProduct(id, input) {
    const supabase = await createClient()
    const { error } = await supabase
      .from('products')
      .update({
        brand: input.brand,
        name: input.name,
        detail: input.detail,
        price_mvr: input.price,
        is_active: input.isActive,
        is_out_of_stock: input.isOutOfStock,
      })
      .eq('id', id)
    return error ? fail(error) : ok
  },
  async moveProduct(id, direction) {
    const products = await this.listProducts(true)
    const index = products.findIndex((p) => p.id === id)
    const swap = products[index + direction]
    if (index < 0 || !swap) return ok
    const supabase = await createClient()
    const current = products[index]
    const a = await supabase.from('products').update({ sort_order: swap.sortOrder }).eq('id', current.id)
    if (a.error) return fail(a.error)
    const b = await supabase.from('products').update({ sort_order: current.sortOrder }).eq('id', swap.id)
    return b.error ? fail(b.error) : ok
  },
  async deleteProduct(id) {
    const supabase = await createClient()
    const { data } = await supabase.from('products').select('storage_path').eq('id', id).maybeSingle()
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) return fail(error)
    if (data?.storage_path) await supabase.storage.from('gallery').remove([data.storage_path])
    return ok
  },

  async getMemberForUser(userId) {
    const supabase = await createClient()
    const { data } = await supabase.from('members').select('*').eq('user_id', userId).maybeSingle()
    return data ? mapMember(data) : null
  },
  async getMember(id) {
    const supabase = await createClient()
    const { data } = await supabase.from('members').select('*').eq('id', id).maybeSingle()
    return data ? mapMember(data) : null
  },
  async listMembers() {
    const supabase = await createClient()
    const { data } = await supabase.from('members').select('*').order('full_name')
    return (data ?? []).map(mapMember)
  },
  async searchMembers(query, limit = 20) {
    const supabase = await createClient()
    const q = query.trim()
    let request = supabase.from('members').select('*').order('created_at', { ascending: false }).limit(limit)
    if (q) {
      const digits = q.replace(/\D/g, '')
      const safe = q.replace(/[^A-Za-z0-9 \-]/g, '')
      const filters = [`member_code.ilike.%${safe}%`, `full_name.ilike.%${safe}%`]
      if (digits) filters.push(`phone.like.%${digits.slice(-7)}%`)
      request = request.or(filters.join(','))
    }
    const { data } = await request
    return (data ?? []).map(mapMember)
  },
  async listTransactions({ memberId, query, limit = 50 }) {
    const supabase = await createClient()
    let request = supabase
      .from('loyalty_transactions')
      .select(TX_SELECT)
      .order('created_at', { ascending: false })
      .limit(limit)
    if (memberId) request = request.eq('member_id', memberId)
    const q = query?.trim().replace(/[^A-Za-z0-9 \-/_]/g, '')
    if (q) {
      const { data: matches } = await supabase
        .from('members')
        .select('id')
        .or(`member_code.ilike.%${q}%,full_name.ilike.%${q}%`)
        .limit(50)
      const ids = (matches ?? []).map((m) => m.id)
      request = request.or(
        [`receipt_no.ilike.%${q}%`, ids.length ? `member_id.in.(${ids.join(',')})` : null]
          .filter(Boolean)
          .join(','),
      )
    }
    const { data } = await request
    const rows = data ?? []
    const reversedIds = new Map<string, string>()
    for (const r of rows) if (r.reverses_id) reversedIds.set(r.reverses_id, r.id)
    const saleIds = rows.filter((r) => r.kind === 'sale' && !reversedIds.has(r.id)).map((r) => r.id)
    if (saleIds.length) {
      const { data: reversals } = await supabase
        .from('loyalty_transactions')
        .select('id, reverses_id')
        .in('reverses_id', saleIds)
      for (const r of reversals ?? []) reversedIds.set(r.reverses_id, r.id)
    }
    return rows.map((r) => mapTx(r, reversedIds))
  },
  async listClaims(memberId) {
    const supabase = await createClient()
    const { data } = await supabase
      .from('benefit_claims')
      .select('*')
      .eq('member_id', memberId)
      .order('created_at', { ascending: false })
    return (data ?? []).map(mapClaim)
  },

  async enrolMember(input) {
    const supabase = await createClient()
    const { data, error } = await supabase.rpc('enrol_member', {
      p_full_name: input.fullName,
      p_phone: input.phone,
      p_email: input.email || null,
      p_birthday: input.birthday || null,
    })
    return error ? fail(error) : { ok: true, value: mapMember(data) }
  },
  async registerSelf(_actor, input) {
    const supabase = await createClient()
    const { data, error } = await supabase.rpc('register_self', {
      p_full_name: input.fullName,
      p_phone: input.phone,
      p_birthday: input.birthday || null,
    })
    return error ? fail(error) : { ok: true, value: mapMember(data) }
  },
  async linkMembership(actor, code, phone) {
    const supabase = await createClient()
    const { data, error } = await supabase.rpc('link_membership', { p_member_code: code, p_phone: phone })
    if (error) return fail(error)
    if (data === 'too_many_attempts') {
      return { ok: false, error: 'Too many attempts. Please try again in an hour or ask our staff.' }
    }
    if (data === 'already_linked') return { ok: false, error: 'Your account is already linked to a membership.' }
    if (data !== 'linked') {
      return { ok: false, error: 'We could not match that member ID and phone number to an unlinked membership.' }
    }
    const member = await this.getMemberForUser(actor.id)
    return member ? { ok: true, value: member } : { ok: false, error: 'Linked, but the membership could not be loaded.' }
  },
  async postSale(input) {
    const supabase = await createClient()
    const { data, error } = await supabase.rpc('post_sale', {
      p_member_id: input.memberId,
      p_receipt_no: input.receiptNo,
      p_sale_total: fromHundredths(input.saleTotal),
      p_credit: fromHundredths(input.credit),
    })
    if (error) return fail(error)
    const tx = await fetchTxById(data.id)
    return tx ? { ok: true, value: tx } : { ok: false, error: 'Sale posted but could not be loaded.' }
  },
  async claimBenefit(input) {
    const supabase = await createClient()
    const { data, error } = await supabase.rpc('claim_benefit', {
      p_member_id: input.memberId,
      p_benefit: input.benefit,
      p_note: input.note ?? null,
    })
    return error ? fail(error) : { ok: true, value: mapClaim(data) }
  },
  async reverseTransaction(input) {
    const supabase = await createClient()
    const { data, error } = await supabase.rpc('reverse_transaction', { p_tx_id: input.txId, p_reason: input.reason })
    if (error) return fail(error)
    const tx = await fetchTxById(data.id)
    return tx ? { ok: true, value: tx } : { ok: false, error: 'Reversal posted but could not be loaded.' }
  },

  async getStats() {
    const supabase = await createClient()
    const { data } = await supabase.rpc('loyalty_stats')
    const raw = (data ?? {}) as Row
    const claimsRaw = (raw.claims ?? {}) as Record<string, number>
    const claims: Partial<Record<BenefitKind, number>> = {}
    for (const kind of BENEFIT_KINDS) claims[kind] = Number(claimsRaw[kind] ?? 0)
    return {
      members: Number(raw.members ?? 0),
      pointsIssued: toHundredths(raw.points_issued),
      pointsRedeemed: toHundredths(raw.points_redeemed),
      outstanding: toHundredths(raw.outstanding),
      claims,
    }
  },
  async listStaff() {
    const supabase = await createClient()
    const { data } = await supabase
      .from('profiles')
      .select('id, email, full_name, role')
      .in('role', ['staff', 'admin'])
      .order('role')
    return (data ?? []).map<StaffUser>((r) => ({
      id: r.id,
      email: r.email ?? '',
      name: r.full_name,
      role: r.role as Role,
    }))
  },
  async setRole(email, role) {
    const supabase = await createClient()
    const { data, error } = await supabase.rpc('set_user_role', { p_email: email, p_role: role })
    if (error) return fail(error)
    if (!data) return { ok: false, error: 'No account found with that email. Ask them to sign up first.' }
    return ok
  },
}
