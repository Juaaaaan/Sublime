/**
 * Contrato visual de la tarjeta de contenido (decision D-2 del change `home-redesign`).
 *
 * Dos variantes, y solo dos, porque hay dos consumidores leidos del frame `3:2905`:
 *
 * - `pillar`: los tres pilares del manifiesto (seccion 2 de `design.md`). Tarjeta blanca
 *   de `p-6` (24px) con radio de 8px y titulo `headline-md` (24px).
 * - `feature`: las tarjetas 1 y 2 del bento de «Nuestras Creaciones» (seccion 3). Fondo
 *   `forest-mist/20`, radio de **16px** (`rounded-card`, D-7) y titulo `headline-lg` (32px).
 *
 * Las medidas sin token nombrado se escriben con la escala numerica de Tailwind, que si
 * emite CSS (`p-8` = 32px, `mt-3` = 12px, `mt-8` = 32px) y pasa `lint:tokens`, en lugar de
 * inventar valores arbitrarios entre corchetes.
 *
 * Tres trampas del frame, ya traducidas aqui (tabla «Lo que el diseno pide y nuestras
 * reglas prohiben» de `design.md`):
 *
 * 1. Los nombres de radio del diseno estan desplazados —alli `rounded-xl` son 8px y
 *    `rounded-2xl` 16px—, asi que se usan `rounded-lg` y `rounded-card`, no los nombres
 *    copiados del HTML.
 * 2. El diseno pide `shadow-sm` en estas tarjetas: prohibido. Se queda sin sombra; la
 *    tarjeta se distingue por fondo y por el aire que la rodea, que es la regla del sistema.
 * 3. El filete del enlace es `border-outline-variant` entero y no `border-deep-moss/30`:
 *    al 30% de opacidad el limite no llega al 3:1 de SC 1.4.11.
 */

/** Las dos variantes del frame. Mas no: las que pidan los changes 5, 11 y 13 se anaden entonces. */
export type ContentCardVariant = 'pillar' | 'feature';

/**
 * Lo comun a las dos variantes. `overflow-hidden` recorta la imagen proyectada al radio de
 * la tarjeta, que es lo que hace que el medio a sangre no se salga de la esquina.
 */
export const CONTENT_CARD_BASE_CLASSES = 'flex flex-col overflow-hidden';

export const CONTENT_CARD_VARIANT_CLASSES: Record<ContentCardVariant, string> = {
  pillar: 'rounded-lg bg-surface-container-lowest',
  feature: 'rounded-card bg-forest-mist/20',
};

/** Padding interno del cuerpo: 24px en el pilar, 32px en la tarjeta del bento. */
export const CONTENT_CARD_BODY_CLASSES: Record<ContentCardVariant, string> = {
  pillar: 'flex flex-col p-md',
  feature: 'flex flex-col p-8',
};

/**
 * El titulo es un `<h3>` en las dos variantes —el frame titula asi tanto los pilares como
 * las tarjetas del bento—, de modo que no hace falta entrada para el nivel. Lo que cambia
 * es el tamano: 24px (`text-h3`) frente a 32px (`text-h2`).
 */
export const CONTENT_CARD_TITLE_CLASSES: Record<ContentCardVariant, string> = {
  pillar: 'text-h3 text-deep-moss',
  feature: 'text-h2 tracking-h2 text-deep-moss',
};

/** Descripcion: 12px por debajo del titulo, cuerpo de 16px en el gris verdoso del sistema. */
export const CONTENT_CARD_DESCRIPTION_CLASSES = 'mt-3 text-body-md text-on-surface-variant';

/**
 * El enlace de la tarjeta. Es un `<a>` con `href` de verdad, asi que el navegador ya lo
 * hace enfocable y lo activa con Intro: es justo el fallo que `category-tabs` tenia con sus
 * `<div [routerLink]>` (WCAG 2.1.1). `flex` lo hace ocupar el ancho de la tarjeta para que
 * el filete superior cruce la tarjeta entera, como en el frame.
 *
 * El anillo de foco es el compartido del sistema, el mismo de `app-button` y `app-chip`.
 */
export const CONTENT_CARD_LINK_CLASSES =
  'mt-8 flex items-center justify-between gap-xs border-t border-outline-variant pt-md text-label-md font-semibold uppercase tracking-label-md text-deep-moss transition-colors duration-300 hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
