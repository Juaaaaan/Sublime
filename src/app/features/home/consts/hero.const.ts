/**
 * Contrato visual y de contenido del hero de la portada.
 *
 * **Seccion 1 del frame WEB** (`09d998926bb6412db558fd5451572a06`, «WEB Home - Sublime Craft
 * Art»), tabla «1. Hero partido 6/6» de `openspec/changes/home-redesign/design.md`. La version
 * anterior de este fichero se midio sobre la pantalla «Nueva Propuesta», que **no es la
 * portada**: de ahi venian el mosaico de dos fotos, la tarjeta girada y el sello de 96px.
 *
 * Lo que el diseno escribe y aqui esta **traducido** (tabla «Lo que el diseno pide y nuestras
 * reglas prohiben»):
 *
 * 1. El radio del diseno esta desplazado: alli `rounded-lg` son **4px**, asi que el CTA lleva
 *    `rounded` (4px) y no `rounded-lg`, que en nuestra escala son 8px.
 * 2. El CTA secundario finge su borde con `shadow-[0_0_0_1px_#2c3528]`: una sombra haciendo de
 *    borde —no ocupa caja y desaparece si alguien desactiva las sombras—, y ademas con el hex
 *    escrito a mano. Aqui es un borde entero de 1px, `border border-deep-moss` (tarea 2.3), que
 *    da 10,6:1 sobre marfil, muy por encima del 3:1 de la SC 1.4.11.
 * 3. El subtitulo va en `text-sage-leaf` en el frame —2,77:1 sobre marfil, incumple la SC
 *    1.4.3— y pasa a `text-secondary` (#54634c, 6,1:1), que conserva el verde (tarea 2.3).
 *
 * **Los CTA son anclas, no `app-button`.** Son navegacion y necesitan `href`. Su aspecto lo pone
 * la directiva `a[appButton]` con el tamano `frame` (32/14px, radio de 4px, etiqueta de 14px) y
 * las variantes `primary-ivory` y `secondary-moss`, definidas en `button.const.ts`.
 */

/** Una cifra del bloque de tres: valor grande y etiqueta pequena, ambas por Transloco. */
export interface HeroStat {
  /** Clave del valor visible (la cifra). */
  readonly valueKey: string;
  /** Clave de la etiqueta que explica la cifra. */
  readonly labelKey: string;
}

/**
 * Las tres cifras del hero, en rejilla de 3 columnas (el frame WEB las pone en rejilla, no en
 * fila con filetes verticales como la pantalla descartada).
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
