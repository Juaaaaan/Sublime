/**
 * Contrato de «En el taller»: **seccion 5 del frame WEB** `09d998926bb6412db558fd5451572a06`
 * (tabla «5. En el taller» de `openspec/changes/home-redesign/design.md`).
 *
 * Traducciones de la tabla «Lo que el diseno pide y nuestras reglas prohiben»:
 *
 * 1. Antecabeza y entradilla van en `text-sage-leaf` en el frame: **2,77:1, incumple la SC
 *    1.4.3**. Aqui, `text-secondary` (#54634c, 6,1:1).
 * 2. El segundo CTA finge su borde con `shadow-[0_0_0_1px_#8C9C82]`: una sombra haciendo de
 *    borde, con el hex a mano, y `sage-leaf` como limite de un control incumple ademas la SC
 *    1.4.11. Se usa la variante `secondary-moss` del boton, la misma del hero, que es
 *    `border border-deep-moss`.
 *
 * Lo que **no** se implementa, y por que (decisiones D-3 y D-6):
 *
 * - **El enlace a Instagram** de la cabecera. La cuenta del frame la escribio su IA y no es la
 *   de la tienda; la real (`INSTAGRAM_SUBLIME`) solo se enlaza desde el pie.
 * - **Los CTA del frame**, que van a `talleres` (el change 12, que no existe) y a Instagram.
 *   Los dos de aqui llevan a paginas que si existen: `/contacto` y `/stock`.
 * - **El texto**: «talleres en Madrid», participantes, mesas con tazas de te. Es una
 *   afirmacion de servicio que nadie ha confirmado. La seccion describe el proceso sin
 *   fechas, plazas ni ubicacion.
 */

import { ButtonVariant } from '../../../shared/consts/components/button/button.const';

/** Un marco de la galeria: cuantas columnas ocupa, con que proporcion y que foto lleva. */
export interface WorkshopFrame {
  /** Clave estable para `track`. */
  readonly id: string;
  /** Clases de columna y proporcion, escritas **sin corchetes**: Tailwind v4 las emite tal cual. */
  readonly classes: string;
  /** Foto propia de un taller, ya recortada a la proporcion del marco. */
  readonly src: string;
  /** Clave del texto alternativo: describe solo lo que se ve. */
  readonly altKey: string;
  /** Clave de la frase del relato: cuenta lo que se ve, sin plazas, fechas ni lugar. */
  readonly captionKey: string;
}

/**
 * Los cuatro marcos del frame, 7 / 5 / 5 / 7 columnas con proporciones distintas.
 *
 * Las fotos son de un taller de la tienda (change `real-photos`), con permiso de las asistentes
 * confirmado el 2026-12-22. Si alguien lo retira, hay que cambiar la foto.
 */
export const WORKSHOP_FRAMES: readonly WorkshopFrame[] = [
  {
    id: 'wide-a',
    classes: 'lg:col-span-7 aspect-16/10',
    src: 'images/home/rc-taller-sala.webp',
    altKey: 'workshop.gallery.room',
    captionKey: 'workshop.story.room',
  },
  {
    id: 'standard',
    classes: 'lg:col-span-5 aspect-4/3',
    src: 'images/home/rc-taller-manos.webp',
    altKey: 'workshop.gallery.hands',
    captionKey: 'workshop.story.hands',
  },
  {
    id: 'square',
    classes: 'lg:col-span-5 aspect-square',
    src: 'images/home/rc-taller-pegatinas.webp',
    altKey: 'workshop.gallery.stickers',
    captionKey: 'workshop.story.stickers',
  },
  {
    id: 'wide-b',
    classes: 'lg:col-span-7 aspect-16/10',
    src: 'images/home/rc-taller-grupo.webp',
    altKey: 'workshop.gallery.table',
    captionKey: 'workshop.story.table',
  },
];

/** Clases comunes de los marcos: fondo tenue mientras carga la foto y radio de 8px. */
export const WORKSHOP_FRAME_BASE_CLASSES = 'relative overflow-hidden rounded-lg bg-surface-container-low';

/** Un CTA al pie: ruta que existe y clave de texto. */
export interface WorkshopCta {
  readonly route: string;
  readonly labelKey: string;
  readonly variant: Extract<ButtonVariant, 'primary-ivory' | 'secondary-moss'>;
}

export const WORKSHOP_CTAS: readonly WorkshopCta[] = [
  { route: '/contacto', labelKey: 'workshop.cta.contact', variant: 'primary-ivory' },
  { route: '/stock', labelKey: 'workshop.cta.pieces', variant: 'secondary-moss' },
];
