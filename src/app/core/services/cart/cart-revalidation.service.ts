import { inject, Injectable } from '@angular/core';
import { CATALOGUE_LINE_MAX } from '../../../shared/consts/cart/cart.const';
import { TOTE_BAGS, toteCartProduct } from '../../../shared/consts/totes/tote-bags.const';
import { CartChange, CartItem, CartRevalidation } from '../../../shared/models/cart/cart.model';
import { Product, StockItem } from '../../../shared/models/products/products.model';
import { ProductsService } from '../products/products.service';
import { CartService } from './cart.service';

/** Lo que el catalogo dice hoy de una pieza: sus datos y cuantas se pueden pedir. */
interface Offer {
  product: Product;
  max: number;
}

const offerKey = (source: CartItem['source'], productId: string) => `${source}:${productId}`;

function catalogueOffers(products: readonly Product[]): [string, Offer][] {
  return products.map((product) => [
    offerKey('catalogue', product.id),
    { product, max: CATALOGUE_LINE_MAX },
  ]);
}

/** Una fila de stock es una unidad: el maximo de la pieza es cuantas filas la repiten. */
function stockOffers(units: readonly StockItem[]): [string, Offer][] {
  const offers = new Map<string, Offer>();
  for (const { product } of units) {
    const key = offerKey('stock', product.id);
    offers.set(key, { product, max: (offers.get(key)?.max ?? 0) + 1 });
  }
  return [...offers];
}

function changesOf(line: CartItem, next: CartItem): CartChange[] {
  const about = { productId: next.product.id, name: next.product.name };
  const changes: CartChange[] = [];
  if (next.product.price !== line.product.price) {
    changes.push({ kind: 'price', ...about, from: line.product.price, to: next.product.price });
  }
  if (next.quantity !== line.quantity) {
    changes.push({ kind: 'quantity', ...about, from: line.quantity, to: next.quantity });
  }
  return changes;
}

/**
 * Contrasta la cesta guardada con el catalogo (D-3 y D-4 de `cart-whatsapp-checkout`). Vive fuera
 * de `CartService` para que el cliente de Supabase no entre en el paquete inicial: solo lo usa
 * `/carrito`.
 */
@Injectable({ providedIn: 'root' })
export class CartRevalidationService {
  private readonly cart = inject(CartService);
  private readonly products = inject(ProductsService);

  /**
   * Actualiza precio y datos de cada linea, ajusta cantidades al maximo, pasa a encargo la pieza
   * sin unidades que sigue en el catalogo y retira lo que ya no existe. No lanza: si el catalogo no responde, la cesta se conserva. Llamar despues del primer
   * renderizado (`afterNextRender`), porque lee la cesta guardada.
   */
  async revalidate(): Promise<CartRevalidation> {
    this.cart.restore();
    const requested = this.cart.items();
    const hasStockLines = requested.some((line) => line.source === 'stock');
    if (!requested.length) return { status: 'checked', changes: [] };

    let offers: Map<string, Offer>;
    try {
      const [products, units] = await Promise.all([
        // El catalogo se lee siempre: una pieza sin unidades puede seguir pidiendose por encargo.
        this.products.getAllProducts(),
        hasStockLines ? this.products.getAvailableStock() : [],
      ]);
      // Las tote bags no estan en la base: sin sumarlas aqui, `/carrito` las retiraria.
      offers = new Map([
        ...catalogueOffers([...products, ...TOTE_BAGS.map(toteCartProduct)]),
        ...stockOffers(units),
      ]);
    } catch {
      return { status: 'unavailable', changes: [] };
    }

    // La cesta puede haber cambiado durante la lectura: se parte de la actual, y solo se tocan
    // las lineas por las que se pregunto.
    const asked = new Set(requested.map((line) => offerKey(line.source, line.product.id)));
    const changes: CartChange[] = [];
    const current = this.cart.items();
    // Vaciada mientras tanto: no hay nada que escribir.
    if (!current.length) return { status: 'checked', changes: [] };

    const next = current.flatMap((line) => {
      const key = offerKey(line.source, line.product.id);
      if (!asked.has(key)) return [line];

      const about = { productId: line.product.id, name: line.product.name };
      const sameSource = offers.get(key);
      const offer = sameSource ?? offers.get(offerKey('catalogue', line.product.id));
      if (!offer) {
        changes.push({ kind: 'removed', ...about });
        return [];
      }
      // Sin unidades hechas pero activa en el catalogo: la linea pasa a ser por encargo.
      const source: CartItem['source'] = sameSource ? line.source : 'catalogue';
      if (!sameSource) changes.push({ kind: 'madeToOrder', ...about, name: offer.product.name });
      const updated = { ...line, ...offer, source, quantity: Math.min(line.quantity, offer.max) };
      changes.push(...changesOf(line, updated));
      return [updated];
    });

    this.cart.replaceItems(next);
    return { status: 'checked', changes };
  }
}
