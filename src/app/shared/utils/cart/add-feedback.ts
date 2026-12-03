import { CartItem } from '../../models/cart/cart.model';
import { Product } from '../../models/products/products.model';

/** Lo que se dice tras pulsar «Anadir a la cesta», junto a la tarjeta y en la region viva. */
export interface AddFeedback {
  /** Tarjeta que lo origino: en `/stock` es la unidad, porque una pieza puede repetirse. */
  cardId: string;
  key: string;
  params: { name: string; count: number };
}

/**
 * `added` es lo que devolvio la cesta. Si no se anadio, el motivo lo pone el origen del limite de
 * la linea, que puede no ser la pagina desde la que se pulsa. La cantidad va en el texto: asi dos
 * pulsaciones seguidas no repiten la misma frase y el lector de pantalla anuncia las dos.
 */
export function addFeedback(
  cardId: string,
  product: Product,
  added: boolean,
  items: readonly CartItem[],
): AddFeedback {
  const line = items.find((item) => item.product.id === product.id);
  const limit = line?.source === 'catalogue' ? 'cart.add.limitCatalogue' : 'cart.add.limitStock';
  return {
    cardId,
    key: added ? 'cart.add.added' : limit,
    params: { name: product.name, count: line?.quantity ?? 0 },
  };
}
