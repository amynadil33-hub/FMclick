export interface Product {
  id: string
  brand: string
  name: string
  detail: string
  price: number
  imageUrl: string
  storagePath: string | null
  isActive: boolean
  isOutOfStock: boolean
  sortOrder: number
}

export type CatalogProduct = Pick<Product, 'id' | 'brand' | 'name' | 'detail' | 'imageUrl'> & {
  price: number | null
}

const product = (
  id: string,
  brand: string,
  name: string,
  detail: string,
  price: number,
  image: string,
  sortOrder: number,
): Product => ({
  id,
  brand,
  name,
  detail,
  price,
  imageUrl: `/products/${image}`,
  storagePath: null,
  isActive: true,
  isOutOfStock: false,
  sortOrder,
})

export const DEFAULT_PRODUCTS: Product[] = [
  product('product_1', 'Giorgio Armani', 'I Will', 'Eau de Parfum · 100 ml', 2450, 'giorgio-armani-i-will.jpeg', 1),
  product('product_2', 'Yves Saint Laurent', 'Libre Intense', 'Eau de Parfum Intense · 90 ml', 2850, 'ysl-libre-intense.jpeg', 2),
  product('product_3', 'Mancera Paris', 'Red Tobacco', 'Eau de Parfum · 120 ml', 2350, 'mancera-red-tobacco.jpeg', 3),
  product('product_4', 'Prada', 'Paradoxe Virtual Flower', 'Eau de Parfum · 90 ml', 2750, 'prada-paradoxe-virtual-flower.jpeg', 4),
  product('product_5', 'Burberry', 'Goddess', 'Eau de Parfum · 100 ml', 2850, 'burberry-goddess.jpeg', 5),
  product('product_6', 'Montblanc', 'Explorer Extreme', 'Parfum · 100 ml', 1950, 'montblanc-explorer-extreme.jpeg', 6),
  product('product_7', 'Davidoff', 'Cool Elixir', 'Parfum Intense · 50 ml', 1650, 'davidoff-cool-elixir.jpeg', 7),
  product('product_8', 'Valentino', 'Donna Born in Roma Coral Fantasy', 'Eau de Parfum · 50 ml', 2150, 'valentino-coral-fantasy.jpeg', 8),
  product('product_9', 'Versace', 'Eros Flame', 'Eau de Parfum · 100 ml', 2250, 'versace-eros-flame.jpeg', 9),
]
