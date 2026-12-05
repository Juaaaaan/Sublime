import { StockStatus } from '../../consts/products/products.const';

export interface ProductImage {
  url: string;
  is_primary: boolean;
  sort_order: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  is_customizable: boolean;
  badge: string | null;
  category: Category | null;
  collection: Collection | null;
  images: ProductImage[];
}

export interface StockItem {
  id: string;
  status: StockStatus;
  product: Product;
}

export interface Category {
  name: string;
  slug: string;
  sort_order?: number;
}

export interface Collection {
  name: string;
  slug: string;
}

/** Una coleccion activa con sus piezas activas, para `/colecciones`. */
export interface CollectionWithProducts extends Collection {
  id: string;
  description: string;
  products: Product[];
}
