/**
 * Plazo de envio que muestra Cuidados (D-8 de `care-times-update`).
 *
 * ⚠️ **Pendiente de revision de Ester** (P-2, P-3): el frame lo escribio la IA de Stitch. La
 * tarifa, el umbral y los municipios viven en `shared/consts/shipping/`, que comparte el carrito.
 */
export const SHIPPING_HOURS = { min: 24, max: 72 } as const;
