/**
 * Contrato de contenido de «The Botanical Elements», **seccion 3 del frame WEB**
 * `09d998926bb6412db558fd5451572a06` (tabla «3. The Botanical Elements» de
 * `openspec/changes/home-redesign/design.md`).
 *
 * La seccion **no se borra** (decision D-1, corregida): la primera version del change la
 * daba por inexistente porque se midio sobre la pantalla «Nueva Propuesta». La portada WEB
 * si la tiene, y con ella sigue viva su deuda de accesibilidad: los dos `<div [routerLink]>`
 * de la version anterior eran enfocables, no tenian rol de enlace y **no se activaban con
 * Intro** (WCAG 2.1.1). Aqui son dos **anclas de verdad**, y hay tests que lo defienden
 * —uno de ellos en Playwright, que pulsa Intro con un evento de confianza—.
 *
 * Traducciones de la tabla «Lo que el diseno pide y nuestras reglas prohiben»:
 *
 * 1. La proporcion se escribe **sin corchetes**: Tailwind v4 emite `aspect-16/10` tal cual,
 *    comprobado en el CSS compilado. Con corchetes chocaria con la regla que los prohibe, y
 *    ademas basta con nombrar la clase en un comentario para que Tailwind la emita.
 * 2. Los radios del frame estan desplazados (su `rounded-lg` son 4px y su `rounded-full`
 *    12px): la tarjeta lleva `rounded-lg` de **nuestra** escala, 8px, y las pildoras el
 *    `rounded-chip` que ya trae `app-chip`.
 * 3. El frame pide `shadow-sm` en las tarjetas: aqui es `shadow-raised`.
 * 4. La antecabeza de las tarjetas va en `primary-fixed-dim` (#c0cab7) en el diseno. Sobre
 *    el velo del 75% puesto encima de una foto clara el peor caso es 3.4:1, por debajo del
 *    4.5:1 de la SC 1.4.3, asi que **todo el texto de la tarjeta va en `ivory-surface`**
 *    (5.5:1 en ese mismo peor caso). Hay un test que lo calcula componiendo el velo sobre
 *    blanco, que es la foto mas desfavorable posible.
 */

/**
 * Las pildoras de filtro de la cabecera.
 *
 * **Son estaticas a proposito**: `app-chip` sin `interactive`, es decir `<span>` no
 * enfocables. El frame las dibuja como un filtro con una activa, pero en esta portada no hay
 * ningun catalogo que filtrar, y `/stock` —la unica pagina con rejilla— **ignora cualquier
 * parametro de categoria** (`stock.ts` carga todo el stock disponible y no lee la ruta). Un
 * control que se anuncia como filtro y no filtra nada es el mismo defecto que D-3 evita con
 * los enlaces a paginas inexistentes, una capa mas abajo. Cuando el catalogo sepa filtrar
 * (change 5), estas pildoras pasan a ser enlaces en una linea.
 */
export const ELEMENT_FILTER_KEYS: readonly string[] = [
  'elements.filters.earrings',
  'elements.filters.pendants',
  'elements.filters.bracelets',
  'elements.filters.rings',
  'elements.filters.totes',
];

/** Una tarjeta del mosaico: su hueco en la rejilla, su foto, su destino y sus textos. */
export interface ElementCard {
  readonly id: string;
  /** 7 y 5 columnas de 12, como pide la tabla. */
  readonly columnClasses: string;
  /** `null` mientras no haya foto (D8): la tarjeta pinta un fondo Deep Moss en su lugar. */
  readonly image: string | null;
  readonly imageAltKey: string | null;
  readonly eyebrowKey: string;
  readonly titleKey: string;
  readonly descriptionKey: string;
  /**
   * Rotulo del enlace. `null` cuando la tarjeta no enlaza: un «Ver…» sobre algo que no se
   * puede pulsar anunciaria una accion que no existe.
   */
  readonly linkKey: string | null;
  /**
   * Ruta **declarada en `app.routes.ts`** (decision D-3), o `null` si la pagina todavia no
   * existe. Sin ruta la tarjeta es un `<div>` y no un ancla: nada enfocable, nada anunciado
   * como enlace. Ver la nota de abajo.
   */
  readonly route: string | null;
}

/**
 * Las dos tarjetas del mosaico, 7 y 5 columnas.
 *
 * ⚠️ **Texto pendiente de revision de Ester** (decision D-6, tabla del roadmap). Los textos
 * del frame los escribio la IA de Stitch y hablan de «elementos botanicos» como si fueran la
 * linea de negocio: lo botanico es la estetica, y lo que la tienda vende son **joyas de
 * resina hechas a mano**. Cada tarjeta describe lo que su foto ensena de verdad, sin nombrar
 * colecciones que nadie ha confirmado.
 *
 * **Destinos (D-3, D-9 de `jewelry-page`)**: la tarjeta de pendientes enlaza `/joyeria`; la de
 * **tote bags enlaza `/tote-bags`** (change `tote-bags-page`, cuyo
 * contenido es marcador hasta D6), y no tiene foto: no hay ninguna en el repositorio (D8). Es
 * la misma tarjeta que dibuja el frame —«Tote Bags & Lino»—, con su hueco a la vista, y no una tarjeta de anillos puesta en su lugar: las tote bags son una de las tres lineas de
 * negocio y sustituirlas las borraba de la portada sin que nadie lo decidiera.
 * `home.spec.ts` comprueba que ningun enlace de la portada apunta a una ruta sin declarar.
 */
export const ELEMENT_CARDS: readonly ElementCard[] = [
  {
    id: 'earrings',
    columnClasses: 'md:col-span-7',
    image: 'images/home/rc-most_earrings.webp',
    imageAltKey: 'elements.cards.earrings.image_alt',
    eyebrowKey: 'elements.cards.earrings.eyebrow',
    titleKey: 'elements.cards.earrings.title',
    descriptionKey: 'elements.cards.earrings.description',
    linkKey: 'elements.cards.earrings.link',
    route: '/joyeria',
  },
  {
    id: 'totes',
    columnClasses: 'md:col-span-5',
    image: null,
    imageAltKey: null,
    eyebrowKey: 'elements.cards.totes.eyebrow',
    titleKey: 'elements.cards.totes.title',
    descriptionKey: 'elements.cards.totes.description',
    linkKey: 'elements.cards.totes.link',
    route: '/tote-bags',
  },
];

/**
 * Fondo de la tarjeta que aun no tiene foto: Deep Moss liso, sin velo (12:1 con el marfil).
 *
 * Entre `md` y `lg` comparte fila con la de foto, que es mucho mas alta: aqui mide lo que mide su
 * texto, sin proporcion y alineada arriba. Estirada o en `aspect-16/10` quedaba un bloque vacio
 * sobre el texto.
 */
export const ELEMENT_CARD_BARE_CLASSES = 'bg-deep-moss md:max-lg:aspect-auto md:max-lg:self-start';

/**
 * La tarjeta entera es el enlace: `aspect-16/10`, radio de 8px y zoom al pasar por encima.
 *
 * La proporcion es un **minimo**: la tarjeta crece cuando el texto no cabe. Por eso recorta con
 * `overflow-clip` y no con `overflow-hidden`, que la convertiria en contenedor de scroll y
 * anularia el minimo automatico por contenido. `w-full` evita que el ancho se derive de la
 * proporcion.
 *
 * El nombre accesible del ancla sale de todo su texto —antecabeza, titulo, descripcion y
 * rotulo— y queda largo. Es el precio de que la tarjeta completa sea accionable, como en el
 * frame: la alternativa, un ancla solo en el titulo, dejaria el resto de la tarjeta como una
 * superficie que parece pulsable y no lo es, que es justo el defecto que esta tarea arregla.
 */
export const ELEMENT_CARD_CLASSES =
  'group relative flex aspect-16/10 w-full flex-col justify-end overflow-clip rounded-lg shadow-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/**
 * La tarjeta con foto por debajo de `lg`: sin proporcion propia, foto arriba y texto debajo. El
 * fondo Deep Moss rellena lo que sobre si la otra tarjeta de la fila resulta mas alta.
 */
export const ELEMENT_CARD_PHOTO_CLASSES =
  'max-lg:aspect-auto max-lg:justify-start max-lg:bg-deep-moss';

/**
 * El hueco de la foto. Por debajo de `lg` va en el flujo, en `aspect-4/3` y **sin nada encima**;
 * desde `lg` llena la tarjeta, bajo el velo y el texto. Recorta el zoom en los dos casos.
 */
export const ELEMENT_MEDIA_CLASSES =
  'relative block aspect-4/3 w-full overflow-clip lg:absolute lg:inset-0 lg:aspect-auto';

/**
 * El velo: degradado hacia arriba desde Deep Moss.
 *
 * El frame escribe `from-deep-moss/75 to-transparent`, con el 75% solo en el borde inferior
 * de la tarjeta: a media altura del bloque de texto el velo ya esta por debajo del 40% y,
 * sobre una foto clara, el texto blanco cae a menos de 2:1. Aqui el degradado mantiene
 * **75% o mas en toda la mitad inferior** (`from` al 90% y `via` al 75% en el 50% de la
 * altura), que es donde vive casi todo el texto: el velo del 75% sobre blanco da 5.5:1 con
 * texto marfil. A 1024 en espanol la antecabeza arranca algo por encima de esa mitad (51-57%
 * de la altura), con el velo en torno al 73,5%: 5,31:1, todavia sobre 4,5:1. `e2e/mobile.spec.ts`
 * mide cada linea contra el alfa que le toca.
 *
 * Solo desde `lg`. Por debajo la tarjeta es baja y el texto la llenaria casi entera, dejando la
 * foto apagada: ahi la foto va limpia y el texto fuera de ella.
 *
 * `aria-hidden` porque no aporta nada a quien no lo ve, y sin el el lector de pantalla
 * anunciaria un elemento vacio dentro del enlace.
 */
export const ELEMENT_VEIL_CLASSES =
  'absolute inset-0 bg-linear-to-t from-deep-moss/90 via-deep-moss/75 to-transparent max-lg:hidden';

/** El bloque de texto: en el flujo (la tarjeta crece con el) y abajo. */
export const ELEMENT_TEXT_CLASSES = 'relative block p-8';

/** Con foto y por debajo de `lg`: Deep Moss liso bajo el texto (12:1 con marfil). */
export const ELEMENT_TEXT_OVER_PHOTO_CLASSES = `${ELEMENT_TEXT_CLASSES} max-lg:bg-deep-moss`;
