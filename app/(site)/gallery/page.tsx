import type { Metadata } from 'next'
import { GalleryBrowser } from '@/components/site/gallery-browser'
import { PageIntro } from '@/components/site/section'
import { repo } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'Look inside FM CLICK: the store, our fragrance collection and branded perfume samples.',
}

export default async function GalleryPage() {
  const [images, settings] = await Promise.all([repo.listGallery(), repo.getSettings()])
  return (
    <>
      <PageIntro eyebrow="Gallery" title="Step inside FM CLICK">
        <p>Browse the shop, the collection and our sample bar. See something you like? Ask us about it on WhatsApp.</p>
      </PageIntro>
      <GalleryBrowser images={images} whatsapp={settings.whatsapp} />
    </>
  )
}
