import { Gift, ShieldCheck, Sparkles, Truck, type LucideIcon } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { DhivehiText, Eyebrow, GoldLink, PageIntro } from '@/components/site/section'
import { DEFAULT_DHIVEHI, whatsappLink } from '@/lib/content'
import { repo } from '@/lib/data'
import { TIERS, formatPoints } from '@/lib/loyalty/engine'

export const metadata: Metadata = {
  title: 'Services',
  description: 'Original fragrances, gift wrapping, free delivery and FM CLICK Rewards with branded perfume samples.',
}

const ICONS: Record<string, LucideIcon> = {
  original: ShieldCheck,
  'gift-wrapping': Gift,
  delivery: Truck,
  rewards: Sparkles,
}

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([repo.listServices(), repo.getSettings()])
  const giftLink = whatsappLink(settings.whatsapp, 'Hi FM CLICK, I would like help choosing a gift-wrapped perfume.')
  const deliveryLink = whatsappLink(settings.whatsapp, 'Hi FM CLICK, do you deliver to my island? I am in: ')

  return (
    <>
      <PageIntro eyebrow="Services" title="More than a bottle on a shelf">
        <p>Everything we do is about helping you find, gift and enjoy the right fragrance.</p>
      </PageIntro>

      <section className="mx-auto max-w-6xl px-4 pb-16 md:px-6">
        <ul className="grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2">
          {services.map((service) => {
            const Icon = ICONS[service.slug] ?? Sparkles
            return (
              <li key={service.id} id={service.slug} className="flex flex-col gap-3 bg-background p-6 md:p-8">
                <Icon className="size-6 text-bronze" aria-hidden="true" />
                <h2 className="font-serif text-2xl font-semibold">{service.title}</h2>
                <p className="leading-relaxed text-muted-foreground">{service.summary}</p>
                {service.slug === 'gift-wrapping' && (
                  <a href={giftLink} target="_blank" rel="noopener noreferrer" className="w-fit text-sm font-medium text-bronze underline underline-offset-4">
                    Ask about a gift on WhatsApp
                  </a>
                )}
                {service.slug === 'delivery' && (
                  <a href={deliveryLink} target="_blank" rel="noopener noreferrer" className="w-fit text-sm font-medium text-bronze underline underline-offset-4">
                    Check delivery to your island
                  </a>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section id="rewards" className="scroll-mt-24 bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 md:grid-cols-2 md:px-6 md:py-24">
          <div className="flex flex-col gap-6">
            <Eyebrow className="text-gold">FM CLICK Rewards</Eyebrow>
            <h2 className="text-balance font-serif text-3xl font-semibold md:text-5xl">Your loyalty, poured into a sample</h2>
            <p className="leading-relaxed text-ink-foreground/80">
              Lifetime points decide your category, and spending points never lowers it. Your first 1,000 available
              points stay locked; every point earned above 1,000 can be used as MVR 1 in store credit.
            </p>
            <div className="relative aspect-[4/5] overflow-hidden rounded-md">
              <Image
                src="/images/dispensers-coolwater.jpg"
                alt="FM CLICK branded perfume dispensers next to a Davidoff Cool Water display"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover object-top"
              />
            </div>
          </div>
          <div className="flex flex-col gap-8">
            <ol className="flex flex-col divide-y divide-gold/20 border-y border-gold/20">
              {TIERS.map((tier) => (
                <li key={tier.id} className="flex flex-col gap-2 py-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-serif text-2xl font-semibold text-gold">{tier.name}</h3>
                    <span className="ltr-num text-sm text-ink-foreground/70">
                      {tier.min === 0 ? 'From 0 points' : `From ${formatPoints(tier.min)} points`}
                    </span>
                  </div>
                  <ul className="flex flex-col gap-1 text-sm text-ink-foreground/85">
                    {tier.perks.map((perk) => (
                      <li key={perk}>{perk}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
            <div className="rounded-md border border-gold/30 p-5">
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-gold">ދިވެހިން</p>
              <DhivehiText text={settings.loyaltyDhivehi || DEFAULT_DHIVEHI} className="text-ink-foreground/90" />
            </div>
            <div className="flex flex-wrap gap-3">
              <GoldLink href="/rewards/register">Join FM CLICK Rewards</GoldLink>
              <GoldLink href="/rewards" variant="ghost-light">
                Open My Rewards
              </GoldLink>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
