import { Product } from '../products/products.model';
import { ShippingMethod } from '../shipping/shipping.model';

/** De donde sale el limite de una linea: unidades en `/stock` o tope fijo por encargo. */
export type CartLineSource = 'catalogue' | 'stock';

export interface CartItem {
  /** Copia del producto en el momento de anadirlo; `/carrito` la contrasta con el catalogo. */
  product: Product;
  quantity: number;
  max: number;
  source: CartLineSource;
}

/** Lo que se guarda en el navegador. */
export interface StoredCart {
  lines: CartItem[];
  shipping: ShippingMethod;
}

/** Algo que cambio en una linea al contrastarla con el catalogo. */
export type CartChange =
  | { kind: 'removed' | 'madeToOrder'; productId: string; name: string }
  | { kind: 'price' | 'quantity'; productId: string; name: string; from: number; to: number };

/** `unavailable`: no se pudo leer el catalogo y la cesta se quedo como estaba. */
export interface CartRevalidation {
  status: 'checked' | 'unavailable';
  changes: readonly CartChange[];
}
