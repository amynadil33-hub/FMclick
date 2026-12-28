import type { GalleryCategory, GalleryImage, Service, SiteSettings } from '@/lib/content'
import type { BenefitKind, Result } from '@/lib/loyalty/engine'
import type { Actor, BenefitClaim, LoyaltyTx, Member, MemberInput, Role } from '@/lib/loyalty/types'
import type { Product } from '@/lib/products'

export interface Stats {
  members: number
  pointsIssued: number
  pointsRedeemed: number
  outstanding: number
  claims: Partial<Record<BenefitKind, number>>
}

export interface StaffUser {
  id: string
  email: string
  name: string | null
  role: Role
}

export interface GalleryInput {
  title: string
  caption: string | null
  alt: string
  category: GalleryCategory
}

export interface ProductInput {
  brand: string
  name: string
  detail: string
  price: number
  isActive: boolean
  isOutOfStock: boolean
}

export interface Repo {
  getSettings(): Promise<SiteSettings>
  updateSettings(patch: Partial<SiteSettings>): Promise<Result<null>>
  listServices(): Promise<Service[]>
  updateService(id: string, patch: { title: string; summary: string }): Promise<Result<null>>
  listGallery(): Promise<GalleryImage[]>
  addGalleryImage(input: GalleryInput, file: File): Promise<Result<null>>
  updateGalleryImage(id: string, input: GalleryInput): Promise<Result<null>>
  moveGalleryImage(id: string, direction: -1 | 1): Promise<Result<null>>
  deleteGalleryImage(id: string): Promise<Result<null>>
  listProducts(includeInactive?: boolean): Promise<Product[]>
  addProduct(input: ProductInput, file: File): Promise<Result<null>>
  updateProduct(id: string, input: ProductInput): Promise<Result<null>>
  moveProduct(id: string, direction: -1 | 1): Promise<Result<null>>
  deleteProduct(id: string): Promise<Result<null>>

  getMemberForUser(userId: string): Promise<Member | null>
  getMember(id: string): Promise<Member | null>
  listMembers(): Promise<Member[]>
  searchMembers(query: string, limit?: number): Promise<Member[]>
  listTransactions(filter: { memberId?: string; query?: string; limit?: number }): Promise<LoyaltyTx[]>
  listClaims(memberId: string): Promise<BenefitClaim[]>

  enrolMember(input: MemberInput, actor: Actor): Promise<Result<Member>>
  registerSelf(actor: Actor, input: MemberInput): Promise<Result<Member>>
  linkMembership(actor: Actor, code: string, phone: string): Promise<Result<Member>>
  postSale(
    input: { memberId: string; receiptNo: string; saleTotal: number; credit: number },
    actor: Actor,
  ): Promise<Result<LoyaltyTx>>
  claimBenefit(
    input: { memberId: string; benefit: BenefitKind; note?: string | null },
    actor: Actor,
  ): Promise<Result<BenefitClaim>>
  reverseTransaction(input: { txId: string; reason: string }, actor: Actor): Promise<Result<LoyaltyTx>>

  getStats(): Promise<Stats>
  listStaff(): Promise<StaffUser[]>
  setRole(email: string, role: Role, actor: Actor): Promise<Result<null>>
}
