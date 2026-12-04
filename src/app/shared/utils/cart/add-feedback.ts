import { CartItem } from '../../models/cart/cart.model';
import { Product } from '../../models/products/products.model';

/** Lo que se dice tras pulsar «Anadir a la cesta». */
export interface AddFeedback {
  key: string;
  params: { name: string; count: number };
  /** La linea tal y como quedo: cualquier cambio posterior la sustituye por otro objeto. */
  line: CartItem | undefined;
}

/**
 * `added` es lo que devolvio la cesta. Si no se anadio, el motivo lo pone el origen del limite de
 * la linea, que puede no ser la pagina desde la que se pulsa. La cantidad va en el texto: asi dos
 * pulsaciones seguidas no repiten la misma frase y el lector de pantalla anuncia las dos.
 */
export function addFeedback(
  product: Product,
  added: boolean,
  items: readonly CartItem[],
): AddFeedback {
  const line = items.find((item) => item.product.id === product.id);
  const limit = line?.source === 'catalogue' ? 'cart.add.limitCatalogue' : 'cart.add.limitStock';
  return {
    key: added ? 'cart.add.added' : limit,
    params: { name: product.name, count: line?.quantity ?? 0 },
    line,
  };
}

/** El aviso deja de valer en cuanto su linea cambia o se retira. */
export function currentFeedback(
  feedback: AddFeedback | null,
  items: readonly CartItem[],
): AddFeedback | null {
  if (!feedback?.line || !items.includes(feedback.line)) return null;
  return feedback;
}
