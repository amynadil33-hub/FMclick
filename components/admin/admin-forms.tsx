'use client'

import { useActionState } from 'react'
import type { FormState } from '@/app/actions/auth'
import {
  addGalleryImage,
  addProduct,
  reverseTransactionAction,
  saveService,
  saveSettings,
  setRoleAction,
  updateProduct,
  updateGalleryImage,
} from '@/app/actions/admin'
import { Field, FormMessage, SubmitButton, inputClass } from '@/components/forms'
import type { GalleryImage, Service, SiteSettings } from '@/lib/content'
import type { Product } from '@/lib/products'

const initial: FormState = {}

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, action] = useActionState(saveSettings, initial)
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Field label="Phone" htmlFor="s-phone">
        <input id="s-phone" name="phone" defaultValue={settings.phone} className={`${inputClass} ltr-num`} />
      </Field>
      <Field label="WhatsApp number" htmlFor="s-wa" hint="Digits only, with country code, e.g. 9609883884.">
        <input id="s-wa" name="whatsapp" defaultValue={settings.whatsapp} className={`${inputClass} ltr-num`} />
      </Field>
      <Field label="Email" htmlFor="s-email">
        <input id="s-email" name="email" type="email" defaultValue={settings.email} className={inputClass} />
      </Field>
      <Field label="Address" htmlFor="s-address">
        <input id="s-address" name="address" defaultValue={settings.address} className={inputClass} />
      </Field>
      <Field label="Opening hours" htmlFor="s-hours" hint="One line per day range.">
        <textarea id="s-hours" name="openingHours" rows={3} defaultValue={settings.openingHours} className={inputClass} />
      </Field>
      <Field label="Google Maps link" htmlFor="s-map">
        <input id="s-map" name="mapUrl" type="url" defaultValue={settings.mapUrl} className={inputClass} />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Loyalty programme text (Dhivehi)" htmlFor="s-dv">
          <textarea
            id="s-dv"
            name="loyaltyDhivehi"
            rows={8}
            dir="rtl"
            lang="dv"
            defaultValue={settings.loyaltyDhivehi}
            className={`${inputClass} font-thaana leading-loose`}
          />
        </Field>
      </div>
      <div className="flex flex-col gap-3 sm:col-span-2">
        <FormMessage state={state} />
        <SubmitButton pendingLabel="Saving" className="self-start">
          Save website content
        </SubmitButton>
      </div>
    </form>
  )
}

export function ServiceForm({ service }: { service: Service }) {
  const [state, action] = useActionState(saveService, initial)
  return (
    <form action={action} className="flex flex-col gap-3 rounded-md border border-border p-4">
      <input type="hidden" name="id" value={service.id} />
      <Field label="Title" htmlFor={`svc-t-${service.id}`}>
        <input id={`svc-t-${service.id}`} name="title" defaultValue={service.title} className={inputClass} />
      </Field>
      <Field label="Description" htmlFor={`svc-s-${service.id}`}>
        <textarea id={`svc-s-${service.id}`} name="summary" rows={3} defaultValue={service.summary} className={inputClass} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton variant="outline" pendingLabel="Saving" className="self-start">
        Save
      </SubmitButton>
    </form>
  )
}

function GalleryFields({ image, prefix }: { image?: GalleryImage; prefix: string }) {
  return (
    <>
      <Field label="Title" htmlFor={`${prefix}-title`}>
        <input id={`${prefix}-title`} name="title" required defaultValue={image?.title} className={inputClass} />
      </Field>
      <Field label="Category" htmlFor={`${prefix}-cat`}>
        <select id={`${prefix}-cat`} name="category" defaultValue={image?.category ?? 'store'} className={inputClass}>
          <option value="store">Inside the Store</option>
          <option value="collection">Fragrance Collection</option>
          <option value="samples">Perfume Samples</option>
        </select>
      </Field>
      <Field label="Alt text" htmlFor={`${prefix}-alt`} hint="Describe the photo for screen-reader users.">
        <input id={`${prefix}-alt`} name="alt" required defaultValue={image?.alt} className={inputClass} />
      </Field>
      <Field label="Caption (optional)" htmlFor={`${prefix}-cap`}>
        <input id={`${prefix}-cap`} name="caption" defaultValue={image?.caption ?? ''} className={inputClass} />
      </Field>
    </>
  )
}

export function AddImageForm() {
  const [state, action] = useActionState(addGalleryImage, initial)
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field label="Image file" htmlFor="new-file" hint="JPG, PNG or WebP, up to 5 MB.">
          <input id="new-file" name="file" type="file" accept="image/jpeg,image/png,image/webp" required className={inputClass} />
        </Field>
      </div>
      <GalleryFields prefix="new" />
      <div className="flex flex-col gap-3 sm:col-span-2">
        <FormMessage state={state} />
        <SubmitButton pendingLabel="Uploading" className="self-start">
          Add to gallery
        </SubmitButton>
      </div>
    </form>
  )
}

export function EditImageForm({ image }: { image: GalleryImage }) {
  const [state, action] = useActionState(updateGalleryImage, initial)
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={image.id} />
      <GalleryFields image={image} prefix={`img-${image.id}`} />
      <div className="flex flex-col gap-2 sm:col-span-2">
        <FormMessage state={state} />
        <SubmitButton variant="outline" pendingLabel="Saving" className="self-start">
          Save details
        </SubmitButton>
      </div>
    </form>
  )
}

function ProductFields({ product, prefix }: { product?: Product; prefix: string }) {
  return (
    <>
      <Field label="Brand / category" htmlFor={`${prefix}-brand`} hint="Products with the same brand are grouped together on the public page.">
        <input id={`${prefix}-brand`} name="brand" required defaultValue={product?.brand} className={inputClass} />
      </Field>
      <Field label="Product name" htmlFor={`${prefix}-name`}>
        <input id={`${prefix}-name`} name="name" required defaultValue={product?.name} className={inputClass} />
      </Field>
      <Field label="Type and size" htmlFor={`${prefix}-detail`} hint="Example: Eau de Parfum · 100 ml">
        <input id={`${prefix}-detail`} name="detail" required defaultValue={product?.detail} className={inputClass} />
      </Field>
      <Field label="Price (MVR)" htmlFor={`${prefix}-price`} hint="You can change this price at any time and save the product.">
        <input
          id={`${prefix}-price`}
          name="price"
          type="number"
          min="0.01"
          max="99999.99"
          step="0.01"
          required
          defaultValue={product?.price}
          className={`${inputClass} ltr-num`}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
        <input name="isOutOfStock" type="checkbox" defaultChecked={product?.isOutOfStock ?? false} className="size-4 accent-[var(--bronze)]" />
        Out of stock (hide the price on the public catalog)
      </label>
      <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
        <input name="isActive" type="checkbox" defaultChecked={product?.isActive ?? true} className="size-4 accent-[var(--bronze)]" />
        Show this product on the public products page
      </label>
    </>
  )
}

export function AddProductForm() {
  const [state, action] = useActionState(addProduct, initial)
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field label="Product image" htmlFor="product-new-file" hint="JPG, PNG or WebP, up to 5 MB.">
          <input
            id="product-new-file"
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            className={inputClass}
          />
        </Field>
      </div>
      <ProductFields prefix="product-new" />
      <div className="flex flex-col gap-3 sm:col-span-2">
        <FormMessage state={state} />
        <SubmitButton pendingLabel="Adding" className="self-start">
          Add product
        </SubmitButton>
      </div>
    </form>
  )
}

export function EditProductForm({ product }: { product: Product }) {
  const [state, action] = useActionState(updateProduct, initial)
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={product.id} />
      <ProductFields product={product} prefix={`product-${product.id}`} />
      <div className="flex flex-col gap-2 sm:col-span-2">
        <FormMessage state={state} />
        <SubmitButton variant="outline" pendingLabel="Saving" className="self-start">
          Save product
        </SubmitButton>
      </div>
    </form>
  )
}

export function ReverseForm({ txId }: { txId: string }) {
  const [state, action] = useActionState(reverseTransactionAction, initial)
  if (state.message) return <FormMessage state={state} />
  return (
    <form action={action} className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <input type="hidden" name="txId" value={txId} />
      <label htmlFor={`reason-${txId}`} className="sr-only">
        Reason for reversal
      </label>
      <input id={`reason-${txId}`} name="reason" required minLength={3} placeholder="Reason, e.g. wrong amount" className={`${inputClass} py-1.5`} />
      <SubmitButton variant="danger" pendingLabel="Reversing" className="shrink-0 py-1.5">
        Reverse
      </SubmitButton>
      <FormMessage state={state} />
    </form>
  )
}

export function RoleForm() {
  const [state, action] = useActionState(setRoleAction, initial)
  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <Field label="Account email" htmlFor="role-email" hint="The person must have created an account first.">
          <input id="role-email" name="email" type="email" required className={inputClass} />
        </Field>
      </div>
      <Field label="Role" htmlFor="role-role">
        <select id="role-role" name="role" defaultValue="staff" className={inputClass}>
          <option value="customer">Customer</option>
          <option value="staff">Staff</option>
          <option value="admin">Admin</option>
        </select>
      </Field>
      <SubmitButton pendingLabel="Saving">Set role</SubmitButton>
      <div className="sm:basis-full">
        <FormMessage state={state} />
      </div>
    </form>
  )
}
