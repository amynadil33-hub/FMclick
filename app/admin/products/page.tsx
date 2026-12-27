import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { deleteProduct, moveProduct } from '@/app/actions/admin'
import { AddProductForm, EditProductForm } from '@/components/admin/admin-forms'
import { repo } from '@/lib/data'

export default async function AdminProductsPage() {
  const products = await repo.listProducts(true)

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Add fragrances, group them by brand and edit MVR prices at any time.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <AddProductForm />
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="product-list-heading">
        <h2 id="product-list-heading" className="font-serif text-2xl font-semibold">
          Current products
        </h2>
        {products.length === 0 && <p className="text-sm text-muted-foreground">No products yet. Add the first one above.</p>}
        <ul className="flex flex-col gap-4">
          {products.map((product, index) => (
            <li key={product.id} className="grid gap-4 rounded-lg border border-border p-4 md:grid-cols-[180px_1fr_auto]">
              <div className="relative aspect-square overflow-hidden rounded-md bg-white">
                <Image src={product.imageUrl} alt="" fill sizes="180px" className="object-contain p-2" />
                {!product.isActive && (
                  <span className="absolute left-2 top-2 rounded bg-ink px-2 py-1 text-xs font-medium text-white">Hidden</span>
                )}
              </div>
              <EditProductForm product={product} />
              <div className="flex gap-2 md:flex-col">
                <form action={moveProduct}>
                  <input type="hidden" name="id" value={product.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button
                    type="submit"
                    disabled={index === 0}
                    className="rounded-md border border-border p-2 disabled:opacity-40"
                    aria-label={`Move ${product.name} up`}
                  >
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </button>
                </form>
                <form action={moveProduct}>
                  <input type="hidden" name="id" value={product.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button
                    type="submit"
                    disabled={index === products.length - 1}
                    className="rounded-md border border-border p-2 disabled:opacity-40"
                    aria-label={`Move ${product.name} down`}
                  >
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </button>
                </form>
                <form action={deleteProduct}>
                  <input type="hidden" name="id" value={product.id} />
                  <button
                    type="submit"
                    className="rounded-md border border-destructive/40 p-2 text-destructive"
                    aria-label={`Delete ${product.name}`}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
