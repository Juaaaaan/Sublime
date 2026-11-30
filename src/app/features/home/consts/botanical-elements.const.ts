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
 *    el velo del 75% puesto encima de una foto clara el peor caso es 3.6:1, por debajo del
 *    4.5:1 de la SC 1.4.3, asi que **todo el texto de la tarjeta va en `ivory-surface`**
 *    (6.2:1 en ese mismo peor caso). Hay un test que lo calcula componiendo el velo sobre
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
  'elements.filters.keyrings',
];

/** Una tarjeta del mosaico: su hueco en la rejilla, su foto, su destino y sus textos. */
export interface ElementCard {
  readonly id: string;
  /** 7 y 5 columnas de 12, como pide la tabla. */
  readonly columnClasses: string;
  readonly image: string;
  readonly imageAltKey: string;
  readonly eyebrowKey: string;
  readonly titleKey: string;
  readonly descriptionKey: string;
  readonly linkKey: string;
  /** Ruta **declarada en `app.routes.ts`** (decision D-3). Ver la nota de abajo. */
  readonly route: string;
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
 * **Destinos (D-3)**: `/joyeria` y `/tote-bags` son los changes 5 y 13 y todavia no existen,
 * asi que las dos tarjetas enlazan paginas que si estan en `app.routes.ts` —`/stock` y
 * `/colecciones`—. `home.spec.ts` comprueba que ningun enlace de la portada apunta a una
 * ruta sin declarar.
 */
export const ELEMENT_CARDS: readonly ElementCard[] = [
  {
    id: 'earrings',
    columnClasses: 'lg:col-span-7',
    image: 'images/home/rc-most_earrings.png',
    imageAltKey: 'elements.cards.earrings.image_alt',
    eyebrowKey: 'elements.cards.earrings.eyebrow',
    titleKey: 'elements.cards.earrings.title',
    descriptionKey: 'elements.cards.earrings.description',
    linkKey: 'elements.cards.earrings.link',
    route: '/stock',
  },
  {
    id: 'rings',
    columnClasses: 'lg:col-span-5',
    image: 'images/home/rc-most_rings.png',
    imageAltKey: 'elements.cards.rings.image_alt',
    eyebrowKey: 'elements.cards.rings.eyebrow',
    titleKey: 'elements.cards.rings.title',
    descriptionKey: 'elements.cards.rings.description',
    linkKey: 'elements.cards.rings.link',
    route: '/colecciones',
  },
];

/**
 * La tarjeta entera es el enlace: `aspect-16/10`, radio de 8px y zoom al pasar por encima.
 *
 * El nombre accesible del ancla sale de todo su texto —antecabeza, titulo, descripcion y
 * rotulo— y queda largo. Es el precio de que la tarjeta completa sea accionable, como en el
 * frame: la alternativa, un ancla solo en el titulo, dejaria el resto de la tarjeta como una
 * superficie que parece pulsable y no lo es, que es justo el defecto que esta tarea arregla.
 */
export const ELEMENT_CARD_CLASSES =
  'group relative block aspect-16/10 overflow-hidden rounded-lg shadow-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/**
 * El velo: degradado hacia arriba desde Deep Moss.
 *
 * El frame escribe `from-deep-moss/75 to-transparent`, con el 75% solo en el borde inferior
 * de la tarjeta: a media altura del bloque de texto el velo ya esta por debajo del 40% y,
 * sobre una foto clara, el texto blanco cae a menos de 2:1. Aqui el degradado mantiene
 * **75% o mas en toda la mitad inferior** (`from` al 90% y `via` al 75% en el 50% de la
 * altura), que es donde vive el texto. El peor caso medible —velo del 75% sobre blanco— da
 * 6.2:1 con texto marfil, y hay un test que lo calcula y que comprueba ademas que el bloque
 * de texto cabe en esa mitad.
 *
 * `aria-hidden` porque no aporta nada a quien no lo ve, y sin el el lector de pantalla
 * anunciaria un elemento vacio dentro del enlace.
 */
export const ELEMENT_VEIL_CLASSES =
  'absolute inset-0 bg-linear-to-t from-deep-moss/90 via-deep-moss/75 to-transparent';
