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
 * - **El enlace a Instagram** de la cabecera. La cuenta `@sublimecraftart` la escribio la IA
 *   del frame y nadie la ha confirmado; no se publica un enlace externo a una cuenta que
 *   puede no ser de la tienda.
 * - **Los CTA del frame**, que van a `talleres` (el change 12, que no existe) y a Instagram.
 *   Los dos de aqui llevan a paginas que si existen: `/contacto` y `/stock`.
 * - **El texto**: «talleres en Madrid», participantes, mesas con tazas de te. Es una
 *   afirmacion de servicio que nadie ha confirmado. La seccion describe el proceso sin
 *   fechas, plazas ni ubicacion.
 */

import { ButtonVariant } from '../../../shared/consts/components/button/button.const';

/** Un marco de la galeria: cuantas columnas ocupa y con que proporcion. */
export interface WorkshopFrame {
  /** Clave estable para `track`. */
  readonly id: string;
  /** Clases de columna y proporcion, escritas **sin corchetes**: Tailwind v4 las emite tal cual. */
  readonly classes: string;
}

/**
 * Los cuatro marcos del frame, 7 / 5 / 5 / 7 columnas con proporciones distintas.
 *
 * **Ninguno lleva foto.** Las cuatro imagenes del repositorio son fotos de producto o ya
 * estan en uso en la misma pantalla (decision del grupo 5, ver informe): un marco con una
 * foto que no es de un taller y un alt que dice que lo es seria inventar. Son marcadores
 * hasta D8 (fotos reales), `aria-hidden` y sin texto.
 */
export const WORKSHOP_FRAMES: readonly WorkshopFrame[] = [
  { id: 'wide-a', classes: 'lg:col-span-7 aspect-16/10' },
  { id: 'standard', classes: 'lg:col-span-5 aspect-4/3' },
  { id: 'square', classes: 'lg:col-span-5 aspect-square' },
  { id: 'wide-b', classes: 'lg:col-span-7 aspect-16/10' },
];

/** Clases comunes de los marcos: fondo tenue y radio de 8px (`rounded-lg` de nuestra escala). */
export const WORKSHOP_FRAME_BASE_CLASSES = 'rounded-lg bg-surface-container-low';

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
