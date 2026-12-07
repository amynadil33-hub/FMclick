import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, DM_Sans, Noto_Sans_Thaana } from 'next/font/google'
import './globals.css'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-cormorant',
  display: 'swap',
})
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans', display: 'swap' })
const thaana = Noto_Sans_Thaana({
  subsets: ['thaana'],
  weight: ['400', '600'],
  variable: '--font-noto-thaana',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'FM CLICK Perfume Shop | Dh. Kudahuvadhoo, Maldives',
    template: '%s | FM CLICK',
  },
  description:
    'Original perfumes and fragrances from popular international brands at FM CLICK in Dh. Kudahuvadhoo, Maldives. Gift wrapping, free delivery and FM CLICK Rewards.',
  applicationName: 'FM CLICK',
  openGraph: {
    title: 'FM CLICK Perfume Shop',
    description: 'Find Your Fragrance. Express Yourself.',
    images: ['/images/storefront-night.jpg'],
  },
  icons: {
    icon: [{ url: '/images/logo-mark.png', type: 'image/png' }],
    shortcut: '/images/logo-mark.png',
    apple: '/images/logo-mark.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#101010',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`bg-background ${cormorant.variable} ${dmSans.variable} ${thaana.variable}`}>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
