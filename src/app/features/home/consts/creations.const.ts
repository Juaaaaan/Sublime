/**
 * Contrato visual y de contenido de «Nuestras Creaciones» (seccion 3 del frame `3:2905`,
 * tabla «3. Nuestras Creaciones» de `openspec/changes/home-redesign/design.md`).
 *
 * Es la seccion que cumple el requisito «The home page says what the shop sells»: las tres
 * lineas de producto —joyeria, tote bags y talleres— en una rejilla bento de 12 columnas
 * (7 + 5 arriba, 12 abajo).
 *
 * **Las dos primeras tarjetas son la variante `feature` de `app-content-card`; la tercera
 * no.** La banda de talleres es una franja oscura de 12 columnas con rejilla interna 7+5,
 * foto a un lado y texto al otro: no tiene medio a sangre encima del cuerpo, ni el mismo
 * fondo, ni el mismo tamano de titulo. Se compone **aqui, en el consumidor**, en vez de
 * abrir una tercera variante del primitivo para un unico uso; el dia que una segunda pagina
 * pida la misma franja, se extrae entonces.
 *
 * **Ninguna de las tres lleva enlace (decision D-3).** `/joyeria`, `/tote-bags` y
 * `/talleres` no existen todavia —son los changes 5, 13 y 12—, y eso incluye el CTA
 * «Descubrir Proximas Fechas» que el frame pone en la banda de talleres: un enlace que no
 * lleva a ninguna parte es peor que ningun enlace para quien usa un lector de pantalla.
 * Cada change anadira el suyo en una linea.
 *
 * Trampas del frame ya traducidas aqui (tabla «Lo que el diseno pide y nuestras reglas
 * prohiben»):
 *
 * 1. Los radios del diseno estan desplazados: su `rounded-2xl` (16px) es nuestro
 *    `rounded-card` (D-7), y lo pone el propio primitivo.
 * 2. La antecabeza va con `tracking-eyebrow-wide` (0.25em) y no con los 0.2em que el frame
 *    escribe aqui y que contradicen los 0.25em de las secciones 2 y 4: es inconsistencia
 *    del generador, y el token unifica.
 * 3. El texto de cabecera **no** usa `max-w-md`: en este tema `--spacing-md` (24px)
 *    ensombrece a `--container-md`, asi que `max-w-md` compilaria a 24px de ancho. Se usa
 *    `max-w-lead` (576px, el token del hero). Desviacion de los 448px del frame, anotada.
 * 4. Ninguna sombra: el frame pide `shadow-sm` en las tarjetas del bento y `shadow-lg` en
 *    la banda. Las tarjetas se distinguen por fondo y por aire, que es la regla del sistema.
 */

/** Seccion: 80px de aire arriba y abajo. El lienzo es el de la pagina, sin fondo propio. */
export const CREATIONS_SECTION_CLASSES = 'py-xl';

/** 1200px centrados con el gutter del sistema. */
export const CREATIONS_CONTAINER_CLASSES = 'mx-auto max-w-content px-gutter';

/** Cabecera de seccion: 48px por encima de la rejilla. */
export const CREATIONS_HEADER_CLASSES = 'mb-lg';

/** Antecabeza de seccion. Ver trampa 2: `tracking-eyebrow-wide`, y `text-secondary` (6.10:1). */
export const CREATIONS_EYEBROW_CLASSES =
  'text-label-sm font-extrabold uppercase tracking-eyebrow-wide text-secondary';

/** El h2 de la seccion va a 48px, como el del manifiesto y el titular del hero. */
export const CREATIONS_TITLE_CLASSES = 'mt-md text-h1 tracking-h1 text-deep-moss';

/** Texto de cabecera. Ver trampa 3: `max-w-lead`, nunca `max-w-md`. */
export const CREATIONS_DESCRIPTION_CLASSES =
  'mt-md max-w-lead text-body-md text-on-surface-variant';

/** Rejilla bento de 12 columnas con gap de 32px; en movil, una columna. */
export const CREATIONS_GRID_CLASSES = 'grid grid-cols-1 gap-8 lg:grid-cols-12';

/**
 * El medio de las tarjetas 1 y 2: 320px de alto, a sangre sobre el radio de la tarjeta.
 *
 * Va proyectado en `[cardMedia]`, que el primitivo saca **fuera** del cuerpo con padding.
 * Para una foto a sangre es justo lo que hace falta —fue el manifiesto, con su caja de
 * icono, el que tuvo que sortearlo—, asi que el primitivo no se toca.
 *
 * El fondo tenue se ve mientras la imagen carga, y es lo unico que se ve en la tarjeta de
 * tote bags, que todavia no tiene foto (decision D8 del roadmap).
 */
export const CREATIONS_MEDIA_CLASSES = 'relative h-80 overflow-hidden bg-forest-mist/40';

/** Las etiquetas de la tarjeta de joyeria: 16px por debajo del texto, gap de 8px. */
export const CREATIONS_TAGS_CLASSES = 'mt-sm flex flex-wrap gap-xs';

/**
 * La banda de talleres: 12 columnas, fondo Deep Moss y rejilla interna de 7 + 5 con gap de
 * 24px. `overflow-hidden` recorta la foto al radio de 16px de la banda.
 */
export const WORKSHOPS_BAND_CLASSES =
  'grid grid-cols-1 gap-md overflow-hidden rounded-card bg-deep-moss lg:col-span-12 lg:grid-cols-12';

/** Columna de texto de la banda: 32px de padding en movil, 48px a partir de `lg`. */
export const WORKSHOPS_TEXT_CLASSES = 'p-8 lg:col-span-7 lg:p-12';

/** Titular de la banda: 48px, como el del hero. El frame titula asi tambien aqui. */
export const WORKSHOPS_TITLE_CLASSES = 'text-h1 tracking-h1 text-ivory-surface';

/** Texto de la banda: 18px en peso 300 (decision D-8) sobre Deep Moss, 9.0:1. */
export const WORKSHOPS_BODY_CLASSES = 'mt-sm text-body-lg font-light text-forest-mist';

/**
 * La nota que ocupa el lugar del CTA «Descubrir Proximas Fechas» del frame. No es un enlace
 * (D-3): dice que las fechas se anunciaran, en lugar de prometer una pagina que no existe.
 *
 * No va en mayusculas: el sistema reserva la caja alta para etiquetas y botones, y esto es
 * una frase.
 */
export const WORKSHOPS_NOTE_CLASSES = 'mt-md text-body-md text-forest-mist';

/** Columna de la foto: 280px de alto en movil, el alto de la banda a partir de `lg`. */
export const WORKSHOPS_MEDIA_CLASSES = 'relative h-70 lg:col-span-5 lg:h-full';

/**
 * Una linea de producto del bento: su hueco en la rejilla, su foto y sus claves de texto.
 *
 * `image` es `null` cuando todavia no hay foto de esa linea en el repositorio. No se
 * rellena con la foto de otra cosa: una foto de pendientes en la tarjeta de tote bags
 * obligaria a escribir un texto alternativo que describe algo que no es lo que la tarjeta
 * presenta.
 */
export interface CreationLine {
  readonly id: string;
  readonly columnClasses: string;
  readonly image: string | null;
  readonly imageAltKey: string | null;
  readonly titleKey: string;
  readonly descriptionKey: string;
  readonly tagKeys: readonly string[];
}

/**
 * Las dos tarjetas de arriba: joyeria en 7 columnas y tote bags en 5.
 *
 * ⚠️ **Texto pendiente de revision de Ester** (decision D-6, tabla del roadmap).
 *
 * Correcciones respecto al frame, que escribio la IA de Stitch:
 *
 * - El frame nombra dos colecciones, «Harry Potter» y «The Matcha Club». La primera es
 *   **propiedad intelectual de un tercero** y ninguna de las dos esta confirmada como
 *   coleccion real de la tienda, asi que no se implementan como nombre: las tarjetas
 *   describen la linea de producto, que es lo verificable.
 * - El distintivo sobre la foto (`top-4 left-4` en el frame) tampoco se implementa: lo que
 *   lleva dentro en el diseno es una afirmacion no verificada del tipo «mas vendido», y el
 *   h3 de la tarjeta ya nombra la linea.
 *
 * Las fotos son **marcadores** hasta D8. `rc-most_earrings.png` y `rc-most_rings.png`
 * venian de `category-tabs`: las dos siguen en uso aqui, asi que **dejan de quedar
 * huerfanas al borrar esa seccion** y la tarea 6.1 ya no debe borrarlas.
 */
export const CREATION_LINES: readonly CreationLine[] = [
  {
    id: 'jewellery',
    columnClasses: 'lg:col-span-7',
    image: 'images/home/rc-most_earrings.png',
    imageAltKey: 'creations.jewellery.image_alt',
    titleKey: 'creations.jewellery.title',
    descriptionKey: 'creations.jewellery.description',
    tagKeys: [
      'creations.jewellery.tags.earrings',
      'creations.jewellery.tags.necklaces',
      'creations.jewellery.tags.rings',
    ],
  },
  {
    id: 'totes',
    columnClasses: 'lg:col-span-5',
    image: null,
    imageAltKey: null,
    titleKey: 'creations.totes.title',
    descriptionKey: 'creations.totes.description',
    tagKeys: [],
  },
];

/**
 * La foto de la banda de talleres. Marcador hasta D8, como las demas.
 *
 * **No es `rc-relax.png`**, que seria la mas parecida a un taller —utiles, flores secas y
 * piezas de resina sobre la mesa— porque el hero ya la usa: la misma foto dos veces en la
 * misma pantalla se ve antes que cualquier otra desviacion. Se usa la de anillos, con un
 * texto alternativo que describe lo que la foto ensena de verdad.
 */
export const WORKSHOPS_IMAGE = 'images/home/rc-most_rings.png';
