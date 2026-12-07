import type { Metadata } from 'next'
import Image from 'next/image'
import { Eyebrow, GoldLink, PageIntro } from '@/components/site/section'

export const metadata: Metadata = {
  title: 'About',
  description: 'How FM CLICK grew from an online perfume business during COVID-19 into a shop in Dh. Kudahuvadhoo.',
}

const TIMELINE = [
  { year: '2020', text: 'FM CLICK starts as an online perfume business during the COVID-19 period.' },
  { year: '2023', text: 'With the support and trust of our customers, we open our physical shop in Dh. Kudahuvadhoo.' },
  { year: 'Today', text: 'A carefully selected collection, gift wrapping, free delivery and FM CLICK Rewards.' },
]

export default function AboutPage() {
  return (
    <>
      <PageIntro eyebrow="About FM CLICK" title="A local perfume shop, built by our customers">
        <p>
          FM CLICK is a locally established perfume and fragrance retail shop based in Dh. Kudahuvadhoo, Maldives.
        </p>
      </PageIntro>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 md:grid-cols-2 md:px-6 md:pb-24">
        <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-ink md:aspect-auto md:min-h-[480px]">
          <Image
            src="/images/storefront-night.jpg"
            alt="FM CLICK perfume shop exterior at night"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col gap-6 leading-relaxed">
          <h2 className="font-serif text-3xl font-semibold">Our story</h2>
          <p>
            Our journey began as an online perfume business during the COVID-19 period, sending original fragrances to
            customers across the atoll when shopping in person was hard.
          </p>
          <p>
            With the support and trust of our customers, we expanded into a physical retail store in 2023. Today, we
            continue our journey with one goal: bringing quality fragrances, trusted products and a better shopping
            experience to our customers.
          </p>
          <ol className="mt-2 flex flex-col border-l border-gold">
            {TIMELINE.map((item) => (
              <li key={item.year} className="flex flex-col gap-1 py-3 pl-5">
                <span className="font-serif text-xl font-semibold text-bronze">{item.year}</span>
                <span className="text-sm text-muted-foreground">{item.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1fr_1.2fr] md:items-center md:px-6 md:py-20">
          <div className="flex flex-col gap-4">
            <Eyebrow className="text-gold">The shop today</Eyebrow>
            <h2 className="font-serif text-3xl font-semibold md:text-4xl">Marble, gold light and hundreds of bottles</h2>
            <p className="leading-relaxed text-ink-foreground/80">
              Walk in and you will find women&apos;s and men&apos;s fragrances on illuminated shelves, a counter of new
              arrivals and gift sets, and our branded sample bar. Whether you love fresh everyday scents, elegant
              fragrances or something unique for special occasions, we will help you find the one that expresses your
              personality.
            </p>
            <div>
              <GoldLink href="/gallery">Look inside</GoldLink>
            </div>
          </div>
          <div className="relative aspect-video overflow-hidden rounded-md">
            <Image
              src="/images/storefront-window.jpg"
              alt="View through the FM CLICK window showing the counter and lit perfume walls"
              fill
              sizes="(min-width: 768px) 55vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
    </>
  )
}
