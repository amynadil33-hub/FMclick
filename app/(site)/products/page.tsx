import { Sparkles } from 'lucide-react'
import type { Metadata } from 'next'
import { ProductCatalog } from '@/components/site/product-catalog'
import { Eyebrow, PageIntro } from '@/components/site/section'
import { repo } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Perfumes & Fragrances',
  description: 'Shop the latest perfumes and fragrances available from FM CLICK, with prices in Maldivian Rufiyaa.',
}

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
            <Eyebrow>Perfume catalog</Eyebrow>
            <h2 id="products-heading" className="mt-2 font-serif text-3xl font-semibold md:text-4xl">
              Signature fragrances
            </h2>
          </div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="size-4 text-bronze" aria-hidden="true" />
            {products.length} fragrances · Prices in MVR
          </p>
        </div>

        <ProductCatalog
          products={products.map(({ id, brand, name, detail, imageUrl, price, isOutOfStock }) => ({
            id,
            brand,
            name,
            detail,
            imageUrl,
            price: isOutOfStock ? null : price,
          }))}
          whatsapp={settings.whatsapp}
        />

        <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
          Availability and prices may change. Please confirm with FM CLICK before ordering.
        </p>
      </section>
    </>
  )
}
