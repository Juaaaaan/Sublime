/**
 * Categorias que `/joyeria` ofrece como filtro, **en el orden en que se muestran** (design D-3).
 * Anillos y llaveros existen en la base pero no se listan, y las piezas de una categoria que
 * no este aqui siguen apareciendo en «Todos».
 */
export const JEWELRY_CATEGORY_SLUGS = [
  'pendientes',
  'colgantes',
  'pulseras',
  'earcuff',
  'chokers',
] as const;

export type JewelryCategorySlug = (typeof JEWELRY_CATEGORY_SLUGS)[number];
