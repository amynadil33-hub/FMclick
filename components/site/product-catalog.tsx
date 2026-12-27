'use client'

import { MessageCircle } from 'lucide-react'
import Image from 'next/image'
import { useMemo, useState } from 'react'
import { whatsappLink } from '@/lib/content'
import type { Product } from '@/lib/products'

const money = new Intl.NumberFormat('en-US')

export function ProductCatalog({ products, whatsapp }: { products: Product[]; whatsapp: string }) {
  const [selectedBrand, setSelectedBrand] = useState('all')
  const brands = useMemo(
    () => [...new Set(products.map((product) => product.brand.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [products],
  )
  const visibleProducts = selectedBrand === 'all' ? products : products.filter((product) => product.brand === selectedBrand)

  if (products.length === 0) {
    return <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">New products are coming soon.</p>
  }

  return (
    <>
      <div className="-mx-4 mb-7 overflow-x-auto px-4 pb-2" aria-label="Filter products by brand">
        <div className="flex min-w-max gap-2">
          <button
            type="button"
            onClick={() => setSelectedBrand('all')}
            aria-pressed={selectedBrand === 'all'}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              selectedBrand === 'all'
                ? 'border-ink bg-ink text-white'
                : 'border-border bg-white/70 text-foreground hover:border-bronze hover:text-bronze'
            }`}
          >
            All brands
          </button>
          {brands.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => setSelectedBrand(brand)}
              aria-pressed={selectedBrand === brand}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                selectedBrand === brand
                  ? 'border-ink bg-ink text-white'
                  : 'border-border bg-white/70 text-foreground hover:border-bronze hover:text-bronze'
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
        {selectedBrand === 'all' ? 'All brands' : selectedBrand} · {visibleProducts.length}{' '}
        {visibleProducts.length === 1 ? 'product' : 'products'}
      </p>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProducts.map((product) => {
          const message = `Hi FM CLICK, I would like to ask about ${product.brand} ${product.name} (${product.detail}) listed at MVR ${money.format(product.price)}.`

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
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Price</p>
                    <p className="ltr-num mt-1 font-serif text-2xl font-semibold text-bronze">
                      MVR {money.format(product.price)}
                    </p>
                  </div>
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
