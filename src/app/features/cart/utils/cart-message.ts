import { MESSAGE_NAME_MAX } from '../consts/cart-page.const';

/** Etiquetas ya traducidas con las que se escribe el pedido. */
export interface CartMessageLabels {
  greeting: string;
  subtotal: string;
  delivery: string;
  shipping: string;
  total: string;
  coupon: string;
  gift: string;
  closing: string;
}

/** El pedido tal como se cuenta: los importes ya llegan formateados. */
export interface CartMessageData {
  lines: readonly { name: string; quantity: number; amountLabel: string }[];
  subtotalLabel: string;
  methodLabel: string;
  shippingLabel: string;
  totalLabel: string;
  coupon?: { code: string; discountLabel: string } | null;
  /** El pedido se compone en viernes: lleva un marcapaginas de regalo. */
  fridayGift?: boolean;
}

/** Recorta por caracteres, no por unidades UTF-16: un emoji partido romperia la codificacion. */
function shorten(name: string): string {
  const chars = Array.from(name.trim());
  return chars.length > MESSAGE_NAME_MAX
    ? `${chars.slice(0, MESSAGE_NAME_MAX - 1).join('')}…`
    : chars.join('');
}

/**
 * Compone el mensaje del pedido (D-6 de `cart-whatsapp-checkout`): saludo, una linea por pieza,
 * importes, modalidad, cupon y regalo del viernes. La vista previa y la URL salen de esta misma cadena. Pura: sin `window`
 * ni red; la URL se arma aparte con `buildWhatsAppUrl`.
 */
export function composeCartMessage(labels: CartMessageLabels, order: CartMessageData): string {
  return [
    labels.greeting,
    '',
    ...order.lines.map((l) => `• ${l.quantity} × ${shorten(l.name)}: ${l.amountLabel}`),
    '',
    `${labels.subtotal}: ${order.subtotalLabel}`,
    ...(order.coupon
      ? [`${labels.coupon} ${order.coupon.code}: ${order.coupon.discountLabel}`]
      : []),
    `${labels.delivery}: ${order.methodLabel}`,
    `${labels.shipping}: ${order.shippingLabel}`,
    `${labels.total}: ${order.totalLabel}`,
    '',
    ...(order.fridayGift ? [labels.gift, ''] : []),
    labels.closing,
  ].join('\n');
}
