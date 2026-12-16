import 'server-only'
import {
  DEFAULT_GALLERY,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  type GalleryImage,
  type Service,
  type SiteSettings,
} from '@/lib/content'
import { BENEFIT_KINDS, normalizePhone, type BenefitKind } from '@/lib/loyalty/engine'
import {
  createSeedDB,
  dbClaimBenefit,
  dbEnrol,
  dbLink,
  dbPostSale,
  dbRegister,
  dbReverse,
  type DemoDB,
} from '@/lib/loyalty/demo-db'
import type { Repo, StaffUser } from './types'
import { DEFAULT_PRODUCTS, type Product } from '@/lib/products'

interface DemoState {
  db: DemoDB
  settings: SiteSettings
  services: Service[]
  gallery: GalleryImage[]
  products: Product[]
  nextImage: number
  nextProduct: number
}

const globalStore = globalThis as unknown as { __fmclickDemo?: DemoState }

export function demoState(): DemoState {
  if (!globalStore.__fmclickDemo) {
    globalStore.__fmclickDemo = {
      db: createSeedDB(),
      settings: { ...DEFAULT_SETTINGS },
      services: DEFAULT_SERVICES.map((s) => ({ ...s })),
      gallery: DEFAULT_GALLERY.map((g) => ({ ...g })),
      products: DEFAULT_PRODUCTS.map((p) => ({ ...p })),
      nextImage: 100,
      nextProduct: 100,
    }
  }
  return globalStore.__fmclickDemo
}

const ok = { ok: true as const, value: null }
const MAX_DEMO_UPLOAD = 2 * 1024 * 1024

export const demoRepo: Repo = {
  async getSettings() {
    return { ...demoState().settings }
  },
  async updateSettings(patch) {
    Object.assign(demoState().settings, patch)
    return ok
  },
  async listServices() {
    return [...demoState().services].sort((a, b) => a.sortOrder - b.sortOrder)
  },
  async updateService(id, patch) {
    const service = demoState().services.find((s) => s.id === id)
    if (!service) return { ok: false, error: 'Service not found.' }
    Object.assign(service, patch)
    return ok
  },
  async listGallery() {
    return [...demoState().gallery].sort((a, b) => a.sortOrder - b.sortOrder)
  },
  async addGalleryImage(input, file) {
    if (file.size > MAX_DEMO_UPLOAD) {
      return { ok: false, error: 'Demo mode accepts images up to 2 MB. Connect Supabase for full uploads.' }
    }
    const state = demoState()
    const buffer = Buffer.from(await file.arrayBuffer())
    const maxOrder = Math.max(0, ...state.gallery.map((g) => g.sortOrder))
    state.gallery.push({
      id: `img_${state.nextImage++}`,
      ...input,
      imageUrl: `data:${file.type};base64,${buffer.toString('base64')}`,
      storagePath: null,
      sortOrder: maxOrder + 1,
    })
    return ok
  },
  async updateGalleryImage(id, input) {
    const image = demoState().gallery.find((g) => g.id === id)
    if (!image) return { ok: false, error: 'Image not found.' }
    Object.assign(image, input)
    return ok
  },
  async moveGalleryImage(id, direction) {
    const sorted = [...demoState().gallery].sort((a, b) => a.sortOrder - b.sortOrder)
    const index = sorted.findIndex((g) => g.id === id)
    const swap = sorted[index + direction]
    if (index < 0 || !swap) return ok
    const current = sorted[index]
    ;[current.sortOrder, swap.sortOrder] = [swap.sortOrder, current.sortOrder]
    return ok
  },
  async deleteGalleryImage(id) {
    const state = demoState()
    state.gallery = state.gallery.filter((g) => g.id !== id)
    return ok
  },
  async listProducts(includeInactive = false) {
    return demoState().products
      .filter((p) => includeInactive || p.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder)
  },
  async addProduct(input, file) {
    if (file.size > MAX_DEMO_UPLOAD) {
      return { ok: false, error: 'Demo mode accepts images up to 2 MB. Connect Supabase for full uploads.' }
    }
    const state = demoState()
    const buffer = Buffer.from(await file.arrayBuffer())
    const maxOrder = Math.max(0, ...state.products.map((p) => p.sortOrder))
    state.products.push({
      id: `product_${state.nextProduct++}`,
      ...input,
      imageUrl: `data:${file.type};base64,${buffer.toString('base64')}`,
      storagePath: null,
      sortOrder: maxOrder + 1,
    })
    return ok
  },
  async updateProduct(id, input) {
    const product = demoState().products.find((p) => p.id === id)
    if (!product) return { ok: false, error: 'Product not found.' }
    Object.assign(product, input)
    return ok
  },
  async moveProduct(id, direction) {
    const sorted = [...demoState().products].sort((a, b) => a.sortOrder - b.sortOrder)
    const index = sorted.findIndex((p) => p.id === id)
    const swap = sorted[index + direction]
    if (index < 0 || !swap) return ok
    const current = sorted[index]
    ;[current.sortOrder, swap.sortOrder] = [swap.sortOrder, current.sortOrder]
    return ok
  },
  async deleteProduct(id) {
    const state = demoState()
    state.products = state.products.filter((p) => p.id !== id)
    return ok
  },

  async getMemberForUser(userId) {
    return demoState().db.members.find((m) => m.userId === userId) ?? null
  },
  async getMember(id) {
    return demoState().db.members.find((m) => m.id === id) ?? null
  },
  async listMembers() {
    return [...demoState().db.members].sort((a, b) => a.fullName.localeCompare(b.fullName))
  },
  async searchMembers(query, limit = 20) {
    const q = query.trim().toUpperCase()
    const members = demoState().db.members
    if (!q) return members.slice(0, limit)
    const phone = normalizePhone(q)
    return members
      .filter(
        (m) =>
          m.code.includes(q) ||
          (phone ? m.phone === phone : m.phone.includes(q.replace(/\D/g, '') || '~')) ||
          m.fullName.toUpperCase().includes(q),
      )
      .slice(0, limit)
  },
  async listTransactions({ memberId, query, limit = 50 }) {
    const q = query?.trim().toUpperCase()
    return demoState()
      .db.transactions.filter((t) => !memberId || t.memberId === memberId)
      .filter(
        (t) =>
          !q ||
          t.receiptNo?.includes(q) ||
          t.memberCode.includes(q) ||
          t.memberName.toUpperCase().includes(q),
      )
      .slice(0, limit)
  },
  async listClaims(memberId) {
    return demoState().db.claims.filter((c) => c.memberId === memberId)
  },

  async enrolMember(input, actor) {
    if (actor.role === 'customer') return { ok: false, error: 'Not authorised.' }
    return dbEnrol(demoState().db, input)
  },
  async registerSelf(actor, input) {
    return dbRegister(demoState().db, actor.id, input)
  },
  async linkMembership(actor, code, phone) {
    return dbLink(demoState().db, actor.id, code, phone)
  },
  async postSale(input, actor) {
    const result = dbPostSale(demoState().db, input, actor)
    return result.ok ? { ok: true, value: result.value.tx } : result
  },
  async claimBenefit(input, actor) {
    return dbClaimBenefit(demoState().db, input, actor)
  },
  async reverseTransaction(input, actor) {
    return dbReverse(demoState().db, input, actor)
  },

  async getStats() {
    const { db } = demoState()
    const claims: Partial<Record<BenefitKind, number>> = {}
    for (const kind of BENEFIT_KINDS) claims[kind] = db.claims.filter((c) => c.benefit === kind).length
    return {
      members: db.members.length,
      pointsIssued: db.transactions.reduce((sum, t) => sum + t.earned, 0),
      pointsRedeemed: db.transactions.reduce((sum, t) => sum + t.credit, 0),
      outstanding: db.members.reduce((sum, m) => sum + m.available, 0),
      claims,
    }
  },
  async listStaff() {
    return demoState()
      .db.users.filter((u) => u.role !== 'customer')
      .map<StaffUser>((u) => ({ id: u.id, email: u.email, name: u.name, role: u.role }))
  },
  async setRole(email, role, actor) {
    if (actor.role !== 'admin') return { ok: false, error: 'Not authorised.' }
    const users = demoState().db.users
    const target = email.trim().toLowerCase()
    if (users.find((u) => u.id === actor.id)?.email === target) {
      return { ok: false, error: 'You cannot change your own role.' }
    }
    let user = users.find((u) => u.email === target)
    if (!user) {
      user = { id: `usr_${users.length + 10}`, email: target, name: target, role }
      users.push(user)
    }
    user.role = role
    return ok
  },
}
