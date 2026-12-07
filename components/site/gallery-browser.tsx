'use client'

import { ChevronLeft, ChevronRight, MessageCircle, X } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { GALLERY_CATEGORIES, whatsappLink, type GalleryCategory, type GalleryImage } from '@/lib/content'
import { cn } from '@/lib/utils'

export function GalleryBrowser({ images, whatsapp }: { images: GalleryImage[]; whatsapp: string }) {
  const [filter, setFilter] = useState<GalleryCategory | 'all'>('all')
  const [index, setIndex] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const touchX = useRef<number | null>(null)

  const visible = filter === 'all' ? images : images.filter((i) => i.category === filter)
  const current = index === null ? null : visible[index]

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (index !== null && !dialog.open) dialog.showModal()
    if (index === null && dialog.open) dialog.close()
  }, [index])

  const step = (delta: number) =>
    setIndex((i) => (i === null ? i : (i + delta + visible.length) % visible.length))

  const askLink = (image: GalleryImage) =>
    whatsappLink(whatsapp, `Hi FM CLICK, I'd like to ask about "${image.title}" from your gallery.`)

  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 md:px-6">
      <div role="group" aria-label="Filter photos" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
        {GALLERY_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={filter === c.id}
            onClick={() => setFilter(c.id)}
            className={cn(
              'shrink-0 rounded-full border px-4 py-2 text-sm transition-colors',
              filter === c.id
                ? 'border-ink bg-ink text-ink-foreground'
                : 'border-border text-foreground hover:border-bronze',
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {`${visible.length} photos shown`}
      </p>

      <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((image, i) => (
          <li key={image.id} className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative aspect-[4/3] overflow-hidden rounded-md bg-ink"
            >
              <Image
                src={image.imageUrl}
                alt={image.alt}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                unoptimized={image.imageUrl.startsWith('data:')}
              />
              <span className="sr-only">{`Open ${image.title} full screen`}</span>
            </button>
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <p className="font-medium">{image.title}</p>
                {image.caption && <p className="text-sm leading-relaxed text-muted-foreground">{image.caption}</p>}
              </div>
              {image.category === 'collection' && (
                <a
                  href={askLink(image)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-bronze hover:text-bronze"
                >
                  <MessageCircle className="size-3.5" aria-hidden="true" />
                  Ask on WhatsApp
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={current ? current.title : 'Photo viewer'}
        onClose={() => setIndex(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink p-0 text-ink-foreground backdrop:bg-ink/90"
      >
        {current && (
          <div
            className="flex h-full flex-col"
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null) return
              const dx = e.changedTouches[0].clientX - touchX.current
              if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1)
              touchX.current = null
            }}
          >
            <div className="flex items-center justify-between px-4 py-3">
              <p className="ltr-num text-sm text-ink-foreground/70">{`${(index ?? 0) + 1} / ${visible.length}`}</p>
              <button
                type="button"
                onClick={() => setIndex(null)}
                className="inline-flex size-10 items-center justify-center rounded-md hover:text-gold"
              >
                <X className="size-6" aria-hidden="true" />
                <span className="sr-only">Close viewer</span>
              </button>
            </div>
            <div className="relative flex-1">
              <Image
                src={current.imageUrl}
                alt={current.alt}
                fill
                sizes="100vw"
                className="object-contain"
                unoptimized={current.imageUrl.startsWith('data:')}
              />
              <button
                type="button"
                onClick={() => step(-1)}
                className="absolute left-2 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-ink/70 hover:text-gold md:inline-flex"
              >
                <ChevronLeft className="size-6" aria-hidden="true" />
                <span className="sr-only">Previous photo</span>
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                className="absolute right-2 top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-ink/70 hover:text-gold md:inline-flex"
              >
                <ChevronRight className="size-6" aria-hidden="true" />
                <span className="sr-only">Next photo</span>
              </button>
            </div>
            <div className="flex flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8">
              <div>
                <p className="font-serif text-xl font-semibold">{current.title}</p>
                {current.caption && <p className="text-sm text-ink-foreground/75">{current.caption}</p>}
                <p className="mt-1 text-xs text-ink-foreground/50 md:hidden">Swipe to see more</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  className="rounded-md border border-ink-foreground/30 px-4 py-2 text-sm md:hidden"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  className="rounded-md border border-ink-foreground/30 px-4 py-2 text-sm md:hidden"
                >
                  Next
                </button>
                {current.category === 'collection' && (
                  <a
                    href={askLink(current)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-medium text-ink"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    Ask on WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
