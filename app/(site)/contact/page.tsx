import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { PageIntro } from '@/components/site/section'
import { formatPhone, whatsappLink } from '@/lib/content'
import { repo } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Call, WhatsApp or email FM CLICK perfume shop in Dh. Kudahuvadhoo, Maldives.',
}

export default async function ContactPage() {
  const s = await repo.getSettings()
  const actions = [
    { icon: Phone, label: 'Call us', value: formatPhone(s.phone), href: `tel:+960${s.phone}`, ltr: true },
    { icon: MessageCircle, label: 'WhatsApp / Viber', value: formatPhone(s.whatsapp), href: whatsappLink(s.whatsapp), ltr: true },
    { icon: Mail, label: 'Email', value: s.email, href: `mailto:${s.email}`, ltr: false },
  ]

  return (
    <>
      <PageIntro eyebrow="Contact" title="Come and smell the difference">
        <p>Visit the shop, or message us and we will help you choose, wrap and deliver.</p>
      </PageIntro>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-20 md:grid-cols-2 md:px-6">
        <div className="flex flex-col gap-6">
          <ul className="flex flex-col gap-3">
            {actions.map(({ icon: Icon, label, value, href, ltr }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="flex items-center gap-4 rounded-md border border-border p-4 transition-colors hover:border-bronze"
                >
                  <span className="flex size-11 items-center justify-center rounded-full bg-ink text-gold">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
                    <span className={ltr ? 'ltr-num font-medium' : 'font-medium'}>{value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <dl className="flex flex-col gap-4 rounded-md bg-muted p-5 text-sm">
            <div className="flex gap-3">
              <MapPin className="size-5 shrink-0 text-bronze" aria-hidden="true" />
              <div>
                <dt className="font-medium">Address</dt>
                <dd className="text-muted-foreground">{s.address}</dd>
                {s.mapUrl ? (
                  <dd>
                    <a href={s.mapUrl} target="_blank" rel="noopener noreferrer" className="text-bronze underline underline-offset-4">
                      Open the map pin
                    </a>
                  </dd>
                ) : (
                  <dd className="text-muted-foreground">Map pin coming soon.</dd>
                )}
              </div>
            </div>
            <div className="flex gap-3">
              <Clock className="size-5 shrink-0 text-bronze" aria-hidden="true" />
              <div>
                <dt className="font-medium">Opening hours</dt>
                <dd className="whitespace-pre-line text-muted-foreground">
                  {s.openingHours || 'Opening hours will be posted soon. Call or WhatsApp us to check.'}
                </dd>
              </div>
            </div>
          </dl>
          <Image
            src="/images/logo-full.png"
            alt="FM CLICK logo with phone 9883884, Facebook FM CLICK, Dh. Kudahuvadhoo"
            width={1149}
            height={1149}
            className="size-44 rounded-md bg-ink"
          />
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-ink md:aspect-auto md:min-h-[520px]">
          <Image
            src="/images/storefront-night.jpg"
            alt="FM CLICK storefront: look for the gold illuminated FM CLICK perfume shop sign"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>
    </>
  )
}
