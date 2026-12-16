import { MessageCircle, Sparkles } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { Eyebrow, PageIntro } from '@/components/site/section'
import { whatsappLink } from '@/lib/content'
import { repo } from '@/lib/data'
import type { Product } from '@/lib/products'

export const metadata: Metadata = {
  title: 'Perfumes & Fragrances',
  description: 'Shop the latest perfumes and fragrances available from FM CLICK, with prices in Maldivian Rufiyaa.',
}

const money = new Intl.NumberFormat('en-US')

export default async function ProductsPage() {
  const [settings, products] = await Promise.all([repo.getSettings(), repo.listProducts()])

  return (
    <>
      <PageIntro eyebrow="The collection" title="Find a scent that feels like you">
        <p>
          Explore our latest fragrances for him and her. Message us to reserve your favourite or ask for a recommendation.
        </p>
      </PageIntro>

      <section className="mx-auto max-w-6xl px-4 pb-20 md:px-6 md:pb-28" aria-labelledby="products-heading">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
          <div>
            <Eyebrow>Available now</Eyebrow>
            <h2 id="products-heading" className="mt-2 font-serif text-3xl font-semibold md:text-4xl">
              Signature fragrances
            </h2>
          </div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="size-4 text-bronze" aria-hidden="true" />
            {products.length} fragrances · Prices in MVR
          </p>
        </div>

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product: Product) => {
            const message = `Hi FM CLICK, I would like to ask about ${product.brand} ${product.name} (${product.detail}) listed at MVR ${money.format(product.price)}.`

            return (
              <li
                key={`${product.brand}-${product.name}`}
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
                      href={whatsappLink(settings.whatsapp, message)}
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

        <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
          Availability and prices may change. Please confirm with FM CLICK before ordering.
        </p>
      </section>
    </>
  )
}
