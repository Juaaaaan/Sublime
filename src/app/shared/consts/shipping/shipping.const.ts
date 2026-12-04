/**
 * Reglas de envio de la tienda: **fuente unica** para el carrito y para Cuidados (D-1 de
 * `cart-whatsapp-checkout`). La tarifa y el umbral son los de la fila 7 del roadmap; los
 * municipios de la entrega en mano los confirmo la clienta el 2026-12-03.
 */
export const SHIPPING_FEE_EUR = 3.99;
export const FREE_SHIPPING_FROM_EUR = 45;

export const HAND_DELIVERY_TOWNS: readonly string[] = [
  'Perales de Tajuña',
  'Tielmes',
  'Morata de Tajuña',
  'Arganda del Rey',
];

/**
 * Redondea a centimos. Las sumas en coma flotante dejan restos (`0.1 + 0.2`) que en el umbral
 * del envio gratuito cambiarian la tarifa.
 */
export function roundToCents(value: number): number {
  return Math.round(value * 100) / 100;
}

function euro(value: number, lang: string, minimumFractionDigits: number): string {
  return new Intl.NumberFormat(lang, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Importe con el formato de moneda del idioma activo, siempre con dos decimales: precios, lineas,
 * subtotal, envio y total. `Intl` existe en Node y en el navegador y no cambia entre servidor y
 * cliente (el idioma lo fija la ruta).
 */
export function formatEuro(value: number, lang: string): string {
  return euro(value, lang, 2);
}

/** La cifra redonda de una regla («desde 45 €»): los enteros salen sin decimales. */
export function formatEuroRule(value: number, lang: string): string {
  return euro(value, lang, Number.isInteger(value) ? 0 : 2);
}
