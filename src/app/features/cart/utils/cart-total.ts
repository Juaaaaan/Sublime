import { roundToCents } from '../../../shared/consts/shipping/shipping.const';

/** Total del pedido: el descuento sale de los productos; el envio se suma aparte. */
export function cartTotal(subtotal: number, discount: number, cost: number): number {
  return roundToCents(subtotal - discount + cost);
}
