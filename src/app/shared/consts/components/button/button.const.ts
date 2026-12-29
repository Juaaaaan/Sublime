/**
 * Unica fuente de las clases de boton: la usan `app-button` (que renderiza un `<button>`) y la
 * directiva `a[appButton]` (que viste un ancla). Nadie mas debe copiar estas cadenas.
 */

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'inverse'
  | 'primary-ivory'
  | 'secondary-moss';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'narrow' | 'narrow-to-lg' | 'frame';

/** Lo comun a todo boton: caja, transicion, anillo de foco (sin color) y estado desactivado. */
const BUTTON_BASE_CLASSES =
  'inline-flex items-center cursor-pointer justify-center gap-xs transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40 disabled:pointer-events-none';

/**
 * Color. Cada variante lleva el color de su anillo de foco: dos utilidades
 * `focus-visible:outline-*` en el mismo elemento las desempataria el orden de la hoja.
 *
 * Nodo `3:1584` del frame «WEB Contacto» para `primary`: fondo `deep-moss`, texto blanco.
 */
export const BUTTON_VARIANT_CLASSES: Readonly<Record<ButtonVariant, string>> = {
  primary: 'bg-deep-moss text-on-primary dark:bg-primary-fixed dark:text-on-primary-fixed hover:opacity-90 focus-visible:outline-primary',
  // Borde `deep-moss` y no `outline-variant`: #c5c7bf da 1.62:1 sobre el fondo de pagina,
  // por debajo del 3:1 que SC 1.4.11 exige al limite de un control. `docs/DESIGN.md`
  // describe este boton con borde Dark Green.
  secondary:
    'bg-transparent border border-deep-moss text-on-surface hover:bg-surface-container-low focus-visible:outline-primary',
  ghost: 'bg-transparent text-on-surface hover:opacity-70 focus-visible:outline-primary',
  /** Invertida, para bloques Deep Moss: el anillo tambien es marfil, `primary` no se veria. */
  inverse: 'bg-ivory-surface text-deep-moss dark:text-on-primary-fixed hover:opacity-90 focus-visible:outline-ivory-surface',
  /** Solida con texto marfil, como los CTA de la portada (frame WEB). */
  'primary-ivory': 'bg-deep-moss text-ivory-surface dark:bg-primary-fixed dark:text-on-primary-fixed hover:opacity-90 focus-visible:outline-primary',
  /** Borde y texto `deep-moss`: el secundario de la portada (frame WEB). */
  'secondary-moss':
    'bg-transparent border border-deep-moss text-deep-moss hover:bg-surface-container-low focus-visible:outline-primary',
};

/**
 * Forma y etiqueta del primitivo: radio de campo y `text-cta` (12px con caja de 16px y peso 600
 * en el propio token) y no `text-label-sm font-semibold`: `text-label-sm` tiene interlineado 1,
 * asi que con el padding vertical de 14px el boton `md` medía 40px en lugar de los 44 del nodo
 * `3:1584`.
 */
const BUTTON_CTA_SHAPE_CLASSES = 'rounded-field font-sans text-cta uppercase tracking-cta';

/**
 * Tamano: padding, radio y etiqueta. `md` es el medido en Figma (32px horizontal / 14px
 * vertical). 32px existe como token nombrado (`cta-x`); la escala `sm`/`md`/`lg` mantiene la
 * proporcion horizontal/vertical: 16/8, 32/14, 48/24.
 */
export const BUTTON_SIZE_CLASSES: Readonly<Record<ButtonSize, string>> = {
  sm: `${BUTTON_CTA_SHAPE_CLASSES} px-sm py-xs`,
  // 32/14 exactos del nodo 3:1584; py-sm (16px) daria 48px de alto frente a los 44 del diseno
  md: `${BUTTON_CTA_SHAPE_CLASSES} px-cta-x py-cta-y`,
  lg: `${BUTTON_CTA_SHAPE_CLASSES} px-lg py-md`,
  /** Alto de `md` con 16px laterales, para etiquetas largas en columnas estrechas. */
  narrow: `${BUTTON_CTA_SHAPE_CLASSES} px-sm py-cta-y`,
  /**
   * `narrow` por debajo de `md` (la etiqueta cabe en una linea en movil) y `lg` desde ahi.
   * `min-h-11`: 14 + 16 + 14 se redondea a 43,98px y la zona pulsable pide 44.
   */
  'narrow-to-lg': `${BUTTON_CTA_SHAPE_CLASSES} min-h-11 px-sm py-cta-y md:px-lg md:py-md`,
  /**
   * Los CTA de la portada (frame WEB, seccion 1): 32/14px, radio de 4px (`rounded`; el
   * `rounded-lg` del frame son 4px y el nuestro 8px) y etiqueta de 14px en negrita.
   */
  frame: 'rounded px-8 py-3.5 font-sans text-label-md font-bold uppercase tracking-label-md',
};

export function buttonClasses(
  variant: ButtonVariant,
  size: ButtonSize,
  fullWidth: boolean,
): string {
  const width = fullWidth ? ' w-full' : '';
  return `${BUTTON_BASE_CLASSES} ${BUTTON_VARIANT_CLASSES[variant]} ${BUTTON_SIZE_CLASSES[size]}${width}`;
}
