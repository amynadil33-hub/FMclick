import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { deleteGalleryImage, moveGalleryImage } from '@/app/actions/admin'
import { AddImageForm, EditImageForm } from '@/components/admin/admin-forms'
import { repo } from '@/lib/data'

export default async function AdminGalleryPage() {
  const images = await repo.listGallery()
  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h1 className="font-serif text-3xl font-semibold">Gallery</h1>
        <div className="rounded-lg border border-border bg-card p-5">
          <AddImageForm />
        </div>
      </section>

      <ul className="flex flex-col gap-4">
        {images.map((img, i) => (
          <li key={img.id} className="grid gap-4 rounded-lg border border-border p-4 md:grid-cols-[180px_1fr_auto]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-muted">
              <Image src={img.imageUrl} alt={img.alt} fill sizes="180px" className="object-cover" />
            </div>
            <EditImageForm image={img} />
            <div className="flex gap-2 md:flex-col">
              <form action={moveGalleryImage}>
                <input type="hidden" name="id" value={img.id} />
                <input type="hidden" name="direction" value="up" />
                <button type="submit" disabled={i === 0} className="rounded-md border border-border p-2 disabled:opacity-40" aria-label={`Move ${img.title} up`}>
                  <ArrowUp className="size-4" aria-hidden="true" />
                </button>
              </form>
              <form action={moveGalleryImage}>
                <input type="hidden" name="id" value={img.id} />
                <input type="hidden" name="direction" value="down" />
                <button
                  type="submit"
                  disabled={i === images.length - 1}
                  className="rounded-md border border-border p-2 disabled:opacity-40"
                  aria-label={`Move ${img.title} down`}
                >
                  <ArrowDown className="size-4" aria-hidden="true" />
                </button>
              </form>
              <form action={deleteGalleryImage}>
                <input type="hidden" name="id" value={img.id} />
                <button type="submit" className="rounded-md border border-destructive/40 p-2 text-destructive" aria-label={`Delete ${img.title}`}>
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
