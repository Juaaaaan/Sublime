/**
 * Contrato visual y de contenido del hero de la portada (seccion 1 del frame `3:2905`,
 * tabla «1. Hero» de `openspec/changes/home-redesign/design.md`).
 *
 * Las medidas salen de esa tabla, no de la captura. Lo que el diseno escribe y aqui esta
 * **traducido** (tabla «Lo que el diseno pide y nuestras reglas prohiben»):
 *
 * 1. El radio del diseno esta desplazado: alli `rounded-lg` son **4px**, asi que el CTA
 *    lleva `rounded` (4px) y no `rounded-lg`, que en nuestra escala son 8px.
 * 2. `hover:bg-sage-leaf` en el CTA primario queda fuera: `sage-leaf` da 2.77:1 y con texto
 *    marfil encima no cumple AA. Se mantiene `bg-deep-moss` bajando opacidad, como
 *    `app-button`.
 * 3. `border-deep-moss/30` en el CTA secundario queda fuera: al 30% el limite del control no
 *    llega al 3:1 de SC 1.4.11. Borde entero.
 * 4. La entradilla va en peso 300 con `font-light` y sin token nuevo (decision D-5).
 *
 * **Por que los CTA no son `app-button`.** El primitivo renderiza un `<button>`, y un
 * `<button [routerLink]>` no tiene `href`: no se abre en otra pestana, no se copia el enlace y
 * `RouterLink` navega por un manejador de click. Estos dos CTA son navegacion, asi que son
 * anclas de verdad. Ademas su forma no es la del primitivo: el frame pide 32/16px de padding,
 * radio de 4px y etiqueta de 14px (`label-md`), frente a los 32/14px, 2px y 12px de
 * `app-button`.
 */

/** Lo comun a los dos CTA del hero: forma, etiqueta, transicion y anillo de foco del sistema. */
export const HERO_CTA_BASE_CLASSES =
  'inline-flex items-center justify-center rounded px-8 py-4 text-label-md font-bold uppercase tracking-label-md transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/** Primario: solido `deep-moss` con texto marfil. El hover baja opacidad, no cambia de color. */
export const HERO_CTA_PRIMARY_CLASSES = `${HERO_CTA_BASE_CLASSES} bg-deep-moss text-ivory-surface hover:opacity-90`;

/** Secundario: transparente con borde entero de 1px, como manda el sistema. */
export const HERO_CTA_SECONDARY_CLASSES = `${HERO_CTA_BASE_CLASSES} border border-deep-moss text-deep-moss hover:bg-surface-container-low`;

/** Una cifra del bloque de tres: valor grande y etiqueta pequena, ambas por Transloco. */
export interface HeroStat {
  /** Clave del valor visible (la cifra). */
  readonly valueKey: string;
  /** Clave de la etiqueta que explica la cifra. */
  readonly labelKey: string;
}

/**
 * Las tres cifras del hero.
 *
 * ⚠️ **Pendiente de confirmacion de Ester.** Las tres afirmaciones las escribio la IA de
 * Stitch, no la dueña de la tienda, y **nadie las ha verificado**: ni que todas las piezas
 * lleven flores reales, ni que ninguna se repita, ni que el taller este en Madrid. Se
 * implementa la estructura porque es la del frame; el contenido queda anotado en la tabla
 * «Texto de marca escrito por maquina, pendiente de revision de Ester» de
 * `openspec/ROADMAP.md`. No se ha inventado ninguna cifra adicional.
 */
export const HERO_STATS: readonly HeroStat[] = [
  { valueKey: 'hero.stats.flowers.value', labelKey: 'hero.stats.flowers.label' },
  { valueKey: 'hero.stats.unique.value', labelKey: 'hero.stats.unique.label' },
  { valueKey: 'hero.stats.studio.value', labelKey: 'hero.stats.studio.label' },
];
