export type GalleryCategory = 'store' | 'collection' | 'samples'

export interface GalleryImage {
  id: string
  title: string
  caption: string | null
  alt: string
  category: GalleryCategory
  imageUrl: string
  storagePath: string | null
  sortOrder: number
}

export interface Service {
  id: string
  slug: string
  title: string
  summary: string
  sortOrder: number
}

export interface SiteSettings {
  phone: string
  whatsapp: string
  email: string
  address: string
  openingHours: string
  mapUrl: string
  loyaltyDhivehi: string
}

export const GALLERY_CATEGORIES: { id: GalleryCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'store', label: 'Inside the Store' },
  { id: 'collection', label: 'Fragrance Collection' },
  { id: 'samples', label: 'Perfume Samples' },
]

/**
 * Working Dhivehi summary shown until the owner pastes the official program
 * wording in Admin → Website content.
 */
export const DEFAULT_DHIVEHI = [
  'FM CLICK ރިވޯޑްސް',
  'ކޮންމެ MVR 100 އަކަށް 1 ޕޮއިންޓް ލިބޭނެ.',
  '250 ޕޮއިންޓް: ކެޓަގަރީ 1 — 2ml ޕާރފިއުމް ސާމްޕަލެއް.',
  '500 ޕޮއިންޓް: ކެޓަގަރީ 2 — MVR 100 އަކަށް 1.5 ޕޮއިންޓް އަދި 5ml ސާމްޕަލެއް.',
  '1,000 ޕޮއިންޓް: ކެޓަގަރީ 3 — MVR 100 އަކަށް 2 ޕޮއިންޓް، 5ml ސާމްޕަލެއް، މަހަކު އެއްފަހަރު ހިލޭ ޕްރީއޯޑަރެއް އަދި އަހަރަކު އެއްފަހަރު އުފަންދުވަހުގެ ހަދިޔާއެއް.',
  'ފުރަތަމަ 1,000 ޕޮއިންޓް ބެލެހެއްޓޭނެ. 1,000 އަށް ވުރެ އިތުރު ކޮންމެ 1 ޕޮއިންޓަކީ MVR 1 ގެ ސްޓޯރ ކްރެޑިޓެވެ.',
].join('\n')

export const DEFAULT_SETTINGS: SiteSettings = {
  phone: '9883884',
  whatsapp: '9741939',
  email: 'Info.fmclick@gmail.com',
  address: 'Dh. Kudahuvadhoo, Maldives',
  openingHours: '',
  mapUrl: '',
  loyaltyDhivehi: '',
}

export const DEFAULT_SERVICES: Service[] = [
  {
    id: 'svc_original',
    slug: 'original',
    title: '100% original fragrances',
    summary:
      'Authentic perfumes from popular international brands, selected for everyday freshness, evening elegance and special occasions.',
    sortOrder: 1,
  },
  {
    id: 'svc_gift',
    slug: 'gift-wrapping',
    title: 'Gift wrapping',
    summary:
      'Tell us who it is for and we will wrap your fragrance beautifully, ready for birthdays, weddings and Eid.',
    sortOrder: 2,
  },
  {
    id: 'svc_delivery',
    slug: 'delivery',
    title: 'Free delivery',
    summary:
      'Free delivery on your order. Message us on WhatsApp to confirm coverage for your island and the timing.',
    sortOrder: 3,
  },
  {
    id: 'svc_rewards',
    slug: 'rewards',
    title: 'FM CLICK Rewards',
    summary:
      'Earn points on every purchase, keep a locked balance of 1,000 points and use only additional points as store credit.',
    sortOrder: 4,
  },
]

const g = (
  n: number,
  title: string,
  caption: string,
  alt: string,
  category: GalleryCategory,
  file: string,
): GalleryImage => ({
  id: `img_${n}`,
  title,
  caption,
  alt,
  category,
  imageUrl: `/images/${file}`,
  storagePath: null,
  sortOrder: n,
})

export const DEFAULT_GALLERY: GalleryImage[] = [
  g(1, 'Inside FM CLICK', 'Gold-lit shelves and marble walls inside our Kudahuvadhoo shop.', 'Wide view of the FM CLICK shop interior with illuminated perfume shelves and a central display counter', 'store', 'interior-wide.jpg'),
  g(2, 'The perfume aisle', "Rows of women's and men's fragrances along the main aisle.", 'Perfume aisle with gold shelves of bottles on the left and a display counter on the right', 'store', 'aisle.jpg'),
  g(3, 'Our storefront', 'Find the glowing FM CLICK sign on the street in Dh. Kudahuvadhoo.', 'FM CLICK perfume shop storefront at night with a gold illuminated sign', 'store', 'storefront-night.jpg'),
  g(4, 'Through the window', 'A look through the front window at the counter and displays.', 'View through the FM CLICK shop window showing the reception counter and lit perfume walls', 'store', 'storefront-window.jpg'),
  g(5, 'Featured designer shelf', 'Statement bottles from our designer collection.', 'Gold shelf of designer perfume bottles beneath a screen showing three decorative bottles', 'collection', 'shelf-jc.jpg'),
  g(6, "Signature women's shelf", 'Floral and fruity favourites, beautifully boxed.', "Shelf of women's perfumes in pink, gold and amber bottles", 'collection', 'shelf-citrus.jpg'),
  g(7, "Men's fragrance wall", 'Fresh aquatic and woody scents for men.', "Wall of men's fragrances in blue and black boxes on gold-framed shelves", 'collection', 'corner-blue.jpg'),
  g(8, 'Display counter', 'Try a bottle at the counter before you choose.', 'Close view of perfume bottles on the tiered display counter', 'collection', 'counter-closeup.jpg'),
  g(9, 'Front counter collection', 'New arrivals and gift sets at the front counter.', 'Tiered front counter of perfume bottles and gift boxes under shop displays', 'collection', 'front-counter.jpg'),
  g(10, 'Branded perfume samples', 'Sample sizes poured from our labelled dispensers.', 'Wall of labelled FM CLICK perfume dispensers above rows of small sample vials', 'samples', 'dispensers-wall.jpg'),
  g(11, 'Sample bar', 'Members collect their tier samples here.', 'Perfume dispenser bar beside a Davidoff Cool Water display', 'samples', 'dispensers-coolwater.jpg'),
]

export function whatsappLink(number: string, text?: string) {
  const digits = number.replace(/\D/g, '')
  const full = digits.length === 7 ? `960${digits}` : digits
  return `https://wa.me/${full}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

export function formatPhone(number: string) {
  const d = number.replace(/\D/g, '')
  return d.length === 7 ? `+960 ${d}` : number
}
