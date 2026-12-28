'use client'

import { MessageCircle, Search } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import { whatsappLink } from '@/lib/content'
import type { CatalogProduct } from '@/lib/products'

const money = new Intl.NumberFormat('en-US')

function brandKey(brand: string) {
  return brand.trim().replace(/\s+/g, ' ').toLowerCase()
}

export function ProductCatalog({ products, whatsapp }: { products: CatalogProduct[]; whatsapp: string }) {
  const [search, setSearch] = useState('')
  const [selectedBrand, setSelectedBrand] = useState('')
  const query = brandKey(search)
  const brands = new Map<string, string>()
  const visibleProducts: CatalogProduct[] = []
  for (const product of products) {
    const key = brandKey(product.brand)
    if (!key.includes(query)) continue
    if (key && !brands.has(key)) brands.set(key, product.brand.trim())
    if (!selectedBrand || key === selectedBrand) visibleProducts.push(product)
  }
  const brandOptions = [...brands].sort(([, a], [, b]) => a.localeCompare(b))

  if (products.length === 0) {
    return <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">New products are coming soon.</p>
  }

  return (
    <>
      <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <label className="grid min-w-0 gap-1.5 text-sm font-medium">
          Search brands
          <span className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-bronze" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setSelectedBrand('')
              }}
              placeholder="Enter a brand name"
              className="min-h-11 w-full rounded-md border border-border bg-white/70 py-2 pr-3 pl-9 text-base"
            />
          </span>
        </label>
        <label className="grid min-w-0 gap-1.5 text-sm font-medium">
          Filter by brand
          <select
            value={selectedBrand}
            onChange={(event) => setSelectedBrand(event.target.value)}
            disabled={brandOptions.length === 0}
            className="min-h-11 w-full rounded-md border border-border bg-white/70 px-3 py-2 text-base disabled:opacity-60"
          >
            <option value="">{query ? 'All matching brands' : 'All brands'}</option>
            {brandOptions.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </div>

      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
        {visibleProducts.length === 0
          ? 'No brands match your search.'
          : `${visibleProducts.length} ${visibleProducts.length === 1 ? 'product' : 'products'}`}
      </p>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProducts.map((product) => {
          const fragrance = `${product.brand} ${product.name} (${product.detail})`
          const price = product.price === null ? null : `MVR ${money.format(product.price)}`
          const message = price === null
            ? `Hi FM CLICK, do you know when ${fragrance} will be back in stock?`
            : `Hi FM CLICK, I would like to ask about ${fragrance} listed at ${price}.`

          return (
            <li
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-md border border-border bg-white/60 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-gold/70 hover:shadow-lg"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-white p-5">
                <Image
                  src={product.imageUrl}
                  alt={`${product.brand} ${product.name} fragrance`}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-contain p-5 transition duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-1 flex-col border-t border-border p-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-bronze">{product.brand}</p>
                <h3 className="text-balance font-serif text-2xl font-semibold leading-tight">{product.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{product.detail}</p>

                <div className="mt-auto flex items-end justify-between gap-4 pt-6">
                  {price === null ? (
                    <p className="rounded-full bg-muted px-3 py-1.5 text-sm font-semibold text-muted-foreground">Out of stock</p>
                  ) : (
                    <div>
                      <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Price</p>
                      <p className="ltr-num mt-1 font-serif text-2xl font-semibold text-bronze">{price}</p>
                    </div>
                  )}
                  <a
                    href={whatsappLink(whatsapp, message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-gold transition hover:bg-bronze hover:text-white"
                    aria-label={`Ask about ${product.brand} ${product.name} on WhatsApp`}
                  >
                    <MessageCircle className="size-5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
