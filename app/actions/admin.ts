'use server'

import { revalidatePath } from 'next/cache'
import { actorWithRole } from '@/lib/auth'
import type { GalleryCategory } from '@/lib/content'
import { repo } from '@/lib/data'
import type { GalleryInput, ProductInput } from '@/lib/data/types'
import type { Role } from '@/lib/loyalty/types'
import type { FormState } from './auth'

const CATEGORIES: GalleryCategory[] = ['store', 'collection', 'samples']
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_UPLOAD = 5 * 1024 * 1024

function refreshSite() {
  revalidatePath('/', 'layout')
}

function text(formData: FormData, key: string, max: number) {
  return String(formData.get(key) ?? '').trim().slice(0, max)
}

function galleryInput(formData: FormData): GalleryInput | string {
  const title = text(formData, 'title', 80)
  const alt = text(formData, 'alt', 200)
  const caption = text(formData, 'caption', 200) || null
  const category = String(formData.get('category')) as GalleryCategory
  if (title.length < 2) return 'Enter a title.'
  if (alt.length < 5) return 'Describe the image for visitors using screen readers (alt text).'
  if (!CATEGORIES.includes(category)) return 'Choose a category.'
  return { title, alt, caption, category }
}

function productInput(formData: FormData): ProductInput | string {
  const brand = text(formData, 'brand', 80)
  const name = text(formData, 'name', 100)
  const detail = text(formData, 'detail', 120)
  const price = Number(String(formData.get('price') ?? '').replace(/,/g, ''))
  if (brand.length < 2) return 'Enter the brand name.'
  if (name.length < 2) return 'Enter the product name.'
  if (detail.length < 2) return 'Enter the fragrance type and size.'
  if (!Number.isFinite(price) || price <= 0 || price > 99999.99) return 'Enter a valid MVR price.'
  return {
    brand,
    name,
    detail,
    price: Math.round(price * 100) / 100,
    isActive: formData.get('isActive') === 'on',
    isOutOfStock: formData.get('isOutOfStock') === 'on',
  }
}

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await actorWithRole(['admin']))) return { error: 'Not authorised.' }
  const mapUrl = text(formData, 'mapUrl', 500)
  if (mapUrl && !/^https:\/\//.test(mapUrl)) return { error: 'The map link must start with https://' }
  const email = text(formData, 'email', 254)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Enter a valid email address.' }
  const result = await repo.updateSettings({
    phone: text(formData, 'phone', 20),
    whatsapp: text(formData, 'whatsapp', 20),
    email,
    address: text(formData, 'address', 200),
    openingHours: text(formData, 'openingHours', 300),
    mapUrl,
    loyaltyDhivehi: text(formData, 'loyaltyDhivehi', 4000),
  })
  if (!result.ok) return { error: result.error }
  refreshSite()
  return { message: 'Website content saved.' }
}

export async function saveService(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await actorWithRole(['admin']))) return { error: 'Not authorised.' }
  const title = text(formData, 'title', 80)
  const summary = text(formData, 'summary', 400)
  if (title.length < 2 || summary.length < 5) return { error: 'Enter a title and a short description.' }
  const result = await repo.updateService(String(formData.get('id')), { title, summary })
  if (!result.ok) return { error: result.error }
  refreshSite()
  return { message: 'Service saved.' }
}

export async function addGalleryImage(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await actorWithRole(['admin']))) return { error: 'Not authorised.' }
  const input = galleryInput(formData)
  if (typeof input === 'string') return { error: input }
  const file = formData.get('file')
  if (!(file instanceof File) || file.size === 0) return { error: 'Choose an image to upload.' }
  if (!IMAGE_TYPES.includes(file.type)) return { error: 'Upload a JPG, PNG or WebP image.' }
  if (file.size > MAX_UPLOAD) return { error: 'Images must be 5 MB or smaller.' }
  const result = await repo.addGalleryImage(input, file)
  if (!result.ok) return { error: result.error }
  refreshSite()
  return { message: 'Image added to the gallery.' }
}

export async function updateGalleryImage(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await actorWithRole(['admin']))) return { error: 'Not authorised.' }
  const input = galleryInput(formData)
  if (typeof input === 'string') return { error: input }
  const result = await repo.updateGalleryImage(String(formData.get('id')), input)
  if (!result.ok) return { error: result.error }
  refreshSite()
  return { message: 'Image details saved.' }
}

export async function moveGalleryImage(formData: FormData) {
  if (!(await actorWithRole(['admin']))) return
  const direction = formData.get('direction') === 'up' ? -1 : 1
  await repo.moveGalleryImage(String(formData.get('id')), direction)
  refreshSite()
}

export async function deleteGalleryImage(formData: FormData) {
  if (!(await actorWithRole(['admin']))) return
  await repo.deleteGalleryImage(String(formData.get('id')))
  refreshSite()
}

export async function addProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await actorWithRole(['admin']))) return { error: 'Not authorised.' }
  const input = productInput(formData)
  if (typeof input === 'string') return { error: input }
  const file = formData.get('file')
  if (!(file instanceof File) || file.size === 0) return { error: 'Choose a product image.' }
  if (!IMAGE_TYPES.includes(file.type)) return { error: 'Upload a JPG, PNG or WebP image.' }
  if (file.size > MAX_UPLOAD) return { error: 'Images must be 5 MB or smaller.' }
  const result = await repo.addProduct(input, file)
  if (!result.ok) return { error: result.error }
  refreshSite()
  return { message: 'Product added.' }
}

export async function updateProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await actorWithRole(['admin']))) return { error: 'Not authorised.' }
  const input = productInput(formData)
  if (typeof input === 'string') return { error: input }
  const result = await repo.updateProduct(String(formData.get('id')), input)
  if (!result.ok) return { error: result.error }
  refreshSite()
  return { message: 'Product saved.' }
}

export async function moveProduct(formData: FormData) {
  if (!(await actorWithRole(['admin']))) return
  const direction = formData.get('direction') === 'up' ? -1 : 1
  await repo.moveProduct(String(formData.get('id')), direction)
  refreshSite()
}

export async function deleteProduct(formData: FormData) {
  if (!(await actorWithRole(['admin']))) return
  await repo.deleteProduct(String(formData.get('id')))
  refreshSite()
}

export async function reverseTransactionAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await actorWithRole(['admin'])
  if (!actor) return { error: 'Not authorised.' }
  const result = await repo.reverseTransaction(
    { txId: String(formData.get('txId')), reason: text(formData, 'reason', 300) },
    actor,
  )
  if (!result.ok) return { error: result.error }
  revalidatePath('/admin')
  revalidatePath('/staff')
  return { message: 'Sale reversed. Points and credit were restored.' }
}

export async function setRoleAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await actorWithRole(['admin'])
  if (!actor) return { error: 'Not authorised.' }
  const email = text(formData, 'email', 254).toLowerCase()
  const role = String(formData.get('role')) as Role
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Enter a valid email address.' }
  if (!['customer', 'staff', 'admin'].includes(role)) return { error: 'Choose a valid role.' }
  const result = await repo.setRole(email, role, actor)
  if (!result.ok) return { error: result.error }
  revalidatePath('/admin')
  return { message: `${email} is now ${role}.` }
}
