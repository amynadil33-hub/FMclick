import Image from 'next/image'
import Link from 'next/link'
import { formatPhone, whatsappLink, type SiteSettings } from '@/lib/content'

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[auto_1fr_1fr] md:px-6">
        <Image
          src="/images/logo-full.png"
          alt="FM CLICK logo with phone 9883884, Facebook FM CLICK, Dh. Kudahuvadhoo"
          width={1149}
          height={1149}
          className="h-40 w-40 bg-ink"
        />
        <div className="flex flex-col gap-3">
          <p className="font-serif text-2xl font-semibold text-gold">FM CLICK perfume shop</p>
          <p className="max-w-sm text-sm leading-relaxed text-ink-foreground/75">
            Original perfumes and fragrances from popular international brands, in {settings.address}.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <a href={`tel:+960${settings.phone}`} className="ltr-num w-fit hover:text-gold">
            Call {formatPhone(settings.phone)}
          </a>
          <a href={whatsappLink(settings.whatsapp)} className="ltr-num w-fit hover:text-gold">
            WhatsApp / Viber {formatPhone(settings.whatsapp)}
          </a>
          <a href={`mailto:${settings.email}`} className="w-fit hover:text-gold">
            {settings.email}
          </a>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-ink-foreground/70">
            <Link href="/rewards" className="hover:text-gold">
              My Rewards
            </Link>
            <Link href="/staff" className="hover:text-gold">
              Staff
            </Link>
            <Link href="/admin" className="hover:text-gold">
              Admin
            </Link>
          </div>
        </div>
      </div>
      <p className="border-t border-gold/15 py-5 text-center text-xs text-ink-foreground/55">
        {`© ${new Date().getFullYear()} FM CLICK, Dh. Kudahuvadhoo, Maldives`}
      </p>
    </footer>
  )
}
