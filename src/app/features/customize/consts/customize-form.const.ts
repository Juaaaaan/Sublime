/** Categorias y tope de la descripcion de `/personaliza` (design.md, D-4). */

/** Lista cerrada de categorias. La etiqueta visible se traduce con `customize.categories.<clave>`. */
export const CUSTOMIZE_CATEGORY_KEYS = ['jewellery', 'accessories', 'totes'] as const;

export type CustomizeCategoryKey = (typeof CUSTOMIZE_CATEGORY_KEYS)[number];

/**
 * Tope de la descripcion. No es un limite documentado de WhatsApp: es prudente para que la URL,
 * ya codificada (un acento ocupa seis caracteres), no se corte. Se verifica a mano con
 * WhatsApp real (tarea 5.4); si corta, se baja.
 */
export const CUSTOMIZE_MAX_LENGTH = 600;
