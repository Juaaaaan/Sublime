/**
 * Datos de negocio del envio (D-8 de `care-times-update`).
 *
 * ⚠️ **Pendientes de revision de Ester** (P-2, P-3, P-4): el frame los escribio la IA de
 * Stitch. La tarifa y el umbral coinciden con la fila 7 del roadmap («3,99 € (gratis desde
 * 45 €)»), que si viene de la clienta; el plazo no. Cuando el carrito (change 7) necesite el
 * mismo dato, sube a `shared/consts/` y esta pagina lo importa de alli.
 */
export const SHIPPING_HOURS = { min: 24, max: 72 } as const;
export const SHIPPING_FEE_EUR = 3.99;
export const FREE_SHIPPING_FROM_EUR = 45;

/**
 * Municipios de la entrega en mano. **Vacio a proposito** (P-4): no se publica ningun lugar
 * hasta que Ester los de, igual que `/contacto` retiro «Madrid, Spain». Si se rellena, la
 * tarjeta los pinta; el spec fija que hoy esta vacio.
 */
export const HAND_DELIVERY_TOWNS: readonly string[] = [];

/**
 * Importe con el formato de moneda del idioma activo. `Intl` existe en Node y en el navegador
 * y no cambia entre servidor y cliente (el idioma lo fija la ruta). Los enteros salen sin
 * decimales («45 €», «€45»).
 */
export function formatEuro(value: number, lang: string): string {
  return new Intl.NumberFormat(lang, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}
