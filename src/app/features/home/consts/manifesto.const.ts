/**
 * Contrato visual y de contenido del manifiesto «¿Qué es SUBLIME?» (seccion 2 del frame
 * `3:2905`, tabla «2. Manifiesto» de `openspec/changes/home-redesign/design.md`).
 *
 * Sustituye a `BrandStory`, que implementaba el frame descartado con dos contadores («01»,
 * «02») y **todo el texto en duro**, sin una sola clave de i18n.
 *
 * Las medidas salen de esa tabla. Lo que el diseno escribe y aqui esta **traducido**
 * (tabla «Lo que el diseno pide y nuestras reglas prohiben»):
 *
 * 1. `text-sage-leaf` en la antecabeza queda fuera: `sage-leaf` sobre marfil da **2.77:1** y
 *    no cumple el 4.5:1 de AA para texto —y menos a 12px—. La antecabeza va en
 *    `text-secondary` (#54634c sobre #f8faf0, ~6.9:1), que es ademas el color que el propio
 *    frame usa para la antecabeza de la seccion 3.
 * 2. El frame pide un tracking de `0.25em` en esta antecabeza. Nuestro token de antecabeza
 *    es `tracking-eyebrow` (0.1em) y `src/tailwind.css` es fichero en serie: no se anade un
 *    token por una seccion, asi que se usa el del sistema. Desviacion anotada en el informe.
 * 3. Los pilares son exactamente la variante `pillar` de `app-content-card` (radio 8px,
 *    fondo blanco, cuerpo `p-md`, titulo 24px): no se vuelve a derivar la tarjeta.
 *
 * El h2 va a **48px (`text-h1`)**, no a 32px: el manifiesto titula como el hero y asi esta
 * en el frame. No es un despiste de jerarquia.
 */

/** Seccion: marfil y 80px de aire arriba y abajo, con el ancho y el gutter del sistema. */
export const MANIFESTO_SECTION_CLASSES = 'bg-ivory-surface py-xl mt-8';

/** Rejilla de 12: manifiesto en 5 columnas, relato en 7, gap de 48px. */
export const MANIFESTO_GRID_CLASSES =
  'mx-auto grid max-w-content grid-cols-1 gap-8 px-gutter lg:grid-cols-12 lg:gap-lg';

/** Antecabeza de la seccion. Ver traduccion 1: `text-secondary`, nunca `text-sage-leaf`. */
export const MANIFESTO_EYEBROW_CLASSES =
  'text-label-sm font-extrabold uppercase tracking-eyebrow-wide text-secondary';

/** Filete decorativo de 64x2px bajo el titular. */
export const MANIFESTO_RULE_CLASSES = 'mt-md h-0.5 w-16 bg-deep-moss/30';

/**
 * La declaracion del manifiesto: `body-lg` en italica y peso 300 (decision D-8, `font-light`
 * sin token nuevo).
 *
 * ⚠️ **No es una cita, a proposito.** El frame la pone entre comillas y la firma «Notas desde
 * mi banco de trabajo», es decir **se la atribuye a la dueña**, y el texto lo escribio la IA
 * de Stitch (decision D-6). Atribuir a una persona unas palabras que no ha dicho es peor que
 * un relleno cualquiera, asi que se implementa sin comillas y sin firma, como voz de la
 * tienda, y la cadena queda anotada en la tabla de texto pendiente de revision del roadmap.
 */
export const MANIFESTO_STATEMENT_CLASSES = 'mt-md text-body-lg font-light italic text-deep-moss';

/** Los dos parrafos del relato, separados 24px: 18px el primero, 16px el segundo. */
export const MANIFESTO_LEAD_CLASSES = 'text-body-lg text-on-surface-variant';
export const MANIFESTO_BODY_CLASSES = 'mt-md text-body-md text-on-surface-variant';

/**
 * Los tres pilares: 64px por debajo del relato, 48px de padding sobre el filete, gap de 32px
 * y tres columnas a partir de `md`.
 */
export const MANIFESTO_PILLARS_CLASSES =
  'mx-auto mt-16 grid max-w-content grid-cols-1 gap-8 border-t border-forest-mist px-gutter pt-lg md:grid-cols-3';

/**
 * Caja de icono de 48x48 con radio de 4px, 20px por encima del titulo.
 *
 * **`order-first` es deliberado.** `app-content-card` proyecta `[cardMedia]` *fuera* del
 * cuerpo con padding, que es lo correcto para la foto a sangre de la tarjeta del bento pero
 * dejaria esta caja pegada al borde de la tarjeta. Asi que el icono entra por el hueco por
 * defecto —dentro del cuerpo `p-md`— y `order-first` lo sube por encima del titulo. El icono
 * es decorativo y va `aria-hidden`, de modo que el orden del DOM no afecta a quien usa un
 * lector de pantalla: el significado esta en el titulo y el texto.
 */
export const MANIFESTO_ICON_BOX_CLASSES =
  'order-first mb-5 grid size-12 place-items-center rounded bg-forest-mist/50';

/** El trazo del icono dentro de la caja. */
export const MANIFESTO_ICON_CLASSES = 'size-6 fill-deep-moss';

/** Los tres iconos en linea, sin libreria: es non-goal explicito del change. */
export type ManifestoPillarIcon = 'flowers' | 'resin' | 'unique';

/** Un pilar: su icono y las dos claves de texto, que llegan traducidas a la tarjeta. */
export interface ManifestoPillar {
  readonly icon: ManifestoPillarIcon;
  readonly titleKey: string;
  readonly descriptionKey: string;
}

/**
 * Los tres pilares del frame.
 *
 * ⚠️ **Texto pendiente de revision de Ester** (decision D-6, tabla del roadmap). Lo que si
 * se ha corregido respecto al frame: el frame habla del taller como «estudio botanico», y la
 * tienda vende **joyas de resina hechas a mano**; lo botanico es la estetica —flores
 * prensadas dentro de la resina—, no el negocio.
 */
export const MANIFESTO_PILLARS: readonly ManifestoPillar[] = [
  {
    icon: 'flowers',
    titleKey: 'manifesto.pillars.flowers.title',
    descriptionKey: 'manifesto.pillars.flowers.description',
  },
  {
    icon: 'resin',
    titleKey: 'manifesto.pillars.resin.title',
    descriptionKey: 'manifesto.pillars.resin.description',
  },
  {
    icon: 'unique',
    titleKey: 'manifesto.pillars.unique.title',
    descriptionKey: 'manifesto.pillars.unique.description',
  },
];
