import { Gift, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Eyebrow, GoldLink } from '@/components/site/section'
import { formatPhone, whatsappLink } from '@/lib/content'
import { repo } from '@/lib/data'

const STRIP = [
  { icon: ShieldCheck, label: '100% original' },
  { icon: Gift, label: 'Gift wrapping' },
  { icon: Truck, label: 'Free delivery' },
  { icon: Sparkles, label: 'Wide collection' },
]

export default async function HomePage() {
  const [settings, gallery] = await Promise.all([repo.getSettings(), repo.listGallery()])
  const collection = gallery.filter((g) => g.category === 'collection').slice(0, 4)

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
        <Image
          src="/images/interior-wide.jpg"
          alt="Inside FM CLICK: gold-lit perfume shelves and a central display counter"
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-[60%_center] opacity-70"
        />
        <div className="absolute inset-0 -z-10 bg-ink/55 md:bg-transparent md:[background:linear-gradient(90deg,rgb(16_16_16/0.85)_0%,rgb(16_16_16/0.55)_45%,transparent_80%)]" />
        <div className="mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-end gap-6 px-4 pb-14 pt-24 md:min-h-[82vh] md:justify-center md:px-6">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-gold">Dh. Kudahuvadhoo, Maldives</p>
          <h1 className="max-w-2xl text-balance font-serif text-5xl font-semibold leading-[1.05] md:text-7xl">
            Find Your Fragrance. Express Yourself.
          </h1>
          <p className="max-w-lg text-pretty text-base leading-relaxed text-ink-foreground/85 md:text-lg">
            Discover original perfumes and fragrances from popular international brands at FM CLICK in Dh.
            Kudahuvadhoo.
          </p>
          <div className="flex flex-wrap gap-3">
            <GoldLink href="/gallery">Explore the Gallery</GoldLink>
            <GoldLink href="/rewards" variant="ghost-light">
              Join FM CLICK Rewards
            </GoldLink>
          </div>
        </div>
      </section>

      <section aria-label="Why FM CLICK" className="border-b border-border">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 md:grid-cols-4">
          {STRIP.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex items-center gap-3 border-border px-4 py-5 text-sm font-medium odd:border-r md:border-r md:px-6 md:last:border-r-0"
            >
              <Icon className="size-5 shrink-0 text-bronze" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex flex-col gap-3">
            <Eyebrow>The collection</Eyebrow>
            <h2 className="text-balance font-serif text-3xl font-semibold md:text-5xl">
              Fresh everyday scents to statement bottles
            </h2>
          </div>
          <Link href="/gallery" className="text-sm font-medium text-bronze underline-offset-4 hover:underline">
            See the full gallery
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {collection.map((image) => (
            <li key={image.id} className="flex flex-col gap-3">
              <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-ink">
                <Image
                  src={image.imageUrl}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
              <p className="text-sm font-medium">{image.title}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:px-6 md:py-24">
          <div className="flex flex-col gap-5">
            <Eyebrow className="text-gold">FM CLICK Rewards</Eyebrow>
            <h2 className="text-balance font-serif text-3xl font-semibold md:text-5xl">
              1,000 points can pay for an MVR 1,000 bottle.
            </h2>
            <p className="max-w-md leading-relaxed text-ink-foreground/80">
              Earn points on every purchase. Each point is worth MVR 1 in store credit once you have 1,000 available, so
              your loyalty can cover a whole perfume. Reach higher categories for branded samples, monthly free
              preorders and a birthday gift.
            </p>
            <div className="flex flex-wrap gap-3">
              <GoldLink href="/rewards/register">Join FM CLICK Rewards</GoldLink>
              <GoldLink href="/services#rewards" variant="ghost-light">
                How it works
              </GoldLink>
            </div>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-md md:aspect-square">
            <Image
              src="/images/dispensers-wall.jpg"
              alt="Labelled FM CLICK perfume dispensers above rows of sample vials"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-top"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1.2fr_1fr] md:items-center md:px-6 md:py-24">
        <div className="relative aspect-video overflow-hidden rounded-md bg-ink">
          <Image
            src="/images/storefront-night.jpg"
            alt="FM CLICK storefront at night with its gold illuminated sign"
            fill
            sizes="(min-width: 768px) 55vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col gap-4">
          <Eyebrow>Visit our store</Eyebrow>
          <h2 className="font-serif text-3xl font-semibold md:text-4xl">Look for the gold sign</h2>
          <p className="leading-relaxed text-muted-foreground">
            Come in to smell before you choose. You will find us in {settings.address}.
            {settings.openingHours ? ` ${settings.openingHours}` : ''}
          </p>
          <div className="flex flex-wrap gap-3">
            <GoldLink href={`tel:+960${settings.phone}`}>
              Call <span className="ltr-num">{formatPhone(settings.phone)}</span>
            </GoldLink>
            <GoldLink href={whatsappLink(settings.whatsapp)} variant="outline">
              WhatsApp us
            </GoldLink>
          </div>
        </div>
      </section>
    </>
  )
}
