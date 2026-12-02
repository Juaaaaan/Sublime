# Design

## Context

Estado de partida (ver `proposal.md`):

- `ProductsService` (change 4): `getProductsByCategory(slug, limit?)`, `getCategories()` (ordenadas por `sort_order`, incluye anillos 60 y llaveros 70), `getFeaturedProducts(limit)`. **No hay un método que devuelva todas las piezas activas.** Todos los métodos de lectura **lanzan** ante error de Supabase. `Product` trae `badge: string | null`, `category`, `images` ordenadas y `getPrimaryImage()`.
- `FeaturedProducts` (`features/home/components/featured-products`) ya resuelve carga/vacío/error con un `state` de tres valores, una región viva persistente y un esqueleto: es el patrón a copiar.
- `app-chip` interactivo (`selected`, `aria-pressed`, 24 px de alto), `app-badge`, `app-button` (solo `<button>`), `buildWhatsAppUrl(number, text)` y `environment.contact.whatsappNumber`.
- Hay **tres tarjetas de producto** (`ProductCard`, la inline de `FeaturedProducts` y `ToteBagCard`); ninguna soporta insignia de la base ni WhatsApp.
- Producción tiene **cinco piezas de relleno** con fotos de `picsum.photos` (D8). Nada de lo que se construya debe afirmar sobre ellas.
- Stitch no es accesible desde los subagentes: este documento vuelca las medidas.

## Goals / Non-Goals

**Goals:**
- Reproducir la estructura de la pantalla `250aad3d…` con tokens del proyecto y datos reales de la base.
- Que el filtrado, los estados y el pedido por WhatsApp funcionen con teclado y lector de pantalla.
- No afirmar nada que Ester no haya confirmado.

**Non-Goals:**
- Esquema, carrito, detalle de pieza, tarjeta compartida, modo enlace de `app-button`, revisión de la cabecera. Ver `proposal.md`.

## Medidas de la pantalla de Stitch y su traducción a tokens

HTML leído verbatim. La configuración del frame redefine los radios (`DEFAULT` 16 px, `lg` 24, `xl` 32) y el espaciado (`base` = 4 px); **se traduce, no se copia**: las utilidades del frame no significan lo mismo en este proyecto.

| Zona | Stitch | Traducción |
| --- | --- | --- |
| Contenedor | `pt-32 pb-xl px-margin-safe max-w-[1200px] mx-auto` | `mx-auto max-w-content px-margin-safe pb-xl`; el `pt-32` (128 px) compensa la cabecera fija del frame: aquí el layout ya reserva su alto, se usa `pt-lg` (48) |
| Cabecera | `mb-lg space-y-md text-center md:text-left` | `mb-lg flex flex-col gap-md text-center md:text-left` |
| Insignia de cabecera | «ENTREGA INMEDIATA», fondo Deep Moss, `rounded-full`, 10 px | **No se implementa** (decisión D-5) |
| `h1` | `text-h1` | `text-h2 tracking-h2 md:text-h1 md:tracking-h1 text-deep-moss`; 32 px en móvil, 48 desde `md:` (precedente de `workshops-page`) |
| Párrafo | `body-lg … max-w-2xl` | `text-body-lg text-on-surface-variant max-w-2xl`; **sin «listas para enviar en 24 horas»** (D-5) |
| Fila de filtros | `flex flex-wrap items-center justify-center md:justify-start gap-2 mb-lg border-b border-outline-variant/30 pb-base` | `flex flex-wrap items-center justify-center gap-xs md:justify-start mb-lg border-b border-outline-variant pb-sm`; `outline-variant/30` es una opacidad arbitraria: el borde decorativo va a color pleno |
| Filtro | `px-sm py-2 rounded-full label-sm uppercase 11px tracking-wider`, activo `bg-primary text-on-primary` | `app-chip` interactivo: `rounded-chip` (12 px, no píldora), `text-label-sm font-extrabold tracking-label`, 24 px de alto, seleccionado `bg-deep-moss text-on-primary`. **Más pequeño que los ~36 px del frame**: se acepta el primitivo (riesgo 1) |
| Rejilla | `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter` | igual (`gap-gutter` es token) |
| Tarjeta | `flex flex-col space-y-sm bg-surface-container-lowest p-base rounded-lg border border-outline-variant/30` | `flex flex-col gap-sm rounded-lg border border-outline-variant bg-surface-container-lowest p-xs`; `rounded-lg` aquí es 8 px (el frame lo lleva a 24); el `p-base` de 4 px se sube a `p-xs` (8) |
| Foto | `aspect-[4/5] rounded-lg overflow-hidden bg-surface-container`, zoom `scale(1.05)` a 700 ms | `aspect-4/5 overflow-hidden rounded-lg bg-surface-container-low`; zoom con `duration-700` en `motion-safe` (el mínimo del proyecto es 300 ms; 700 es lento a propósito, como el frame) |
| Etiqueta sobre la foto | «LISTO PARA ENVÍO», `top-sm right-sm`, blanca translúcida | **Se sustituye** por `app-badge` con `product.badge`, arriba a la izquierda como `ToteBagCard`, solo si existe (D-5) |
| Bloque de texto | `px-base pb-base space-y-1` | `flex flex-col gap-1 px-xs pb-xs` |
| Nombre | `font-h3 text-body-lg` | `text-body-lg font-semibold text-on-surface` |
| Categoría | `label-sm 11px uppercase tracking-wider` | `text-label-sm font-semibold tracking-label uppercase text-on-surface-variant`; 11 px no está en la escala: 12 |
| Nota | `9px italic` «Acabado artesanal» | `text-body-sm italic text-on-surface-variant`, con `description` de la base si existe; **9 px no está en la escala** y el texto del frame es relleno |
| Precio | `body-md font-semibold` «12,00€» | `text-body-md font-semibold text-deep-moss`, `currency:'EUR':'symbol':'1.2-2'` con el idioma activo → «12,00 €» |
| Botón | `px-sm py-2 bg-primary rounded-full 10px` «PEDIR POR WHATSAPP» | ancla con las clases de CTA del primitivo (`bg-deep-moss text-on-primary rounded-field px-cta-x py-cta-y text-cta uppercase tracking-cta`): **44 px de alto**, no los ~28 del frame (D-6) |
| Banda final | `mt-xl py-lg px-lg rounded-xl` Deep Moss, `flex-col md:flex-row gap-lg` | `mt-xl rounded-lg bg-deep-moss p-md md:p-lg text-on-primary-container flex flex-col items-center gap-lg md:flex-row` |
| Título de banda | `h2` | `text-h2-mobile md:text-h2 tracking-h2 text-ivory-surface` |
| Texto de banda | `body-md`, color `forest-mist` | `text-body-md text-forest-mist` (contraste claro sobre Deep Moss, a comprobar con herramienta) |
| Botón de banda | `px-lg py-sm rounded-full` ivory, texto Deep Moss | secundario invertido: ancla `bg-ivory-surface text-deep-moss rounded-field px-cta-x py-cta-y text-cta` |
| Imagen de banda | `w-full md:w-1/3 aspect-square rounded-xl shadow-lg` | `w-full md:w-1/3 aspect-square rounded-lg object-cover`, sin `shadow-lg` |

## Decisions

### D-1. `/joyeria` vive en el pie, no en la cabecera

La cabecera tiene siete enlaces y con ocho el logo se parte (`workshops-page` lo midió: entre 770 y 1190 px). `/joyeria` se enlaza desde `LINKS_FOOTER` (`footer.links.jewelry`) y desde las tarjetas de categoría de la portada, que dejan de apuntar a `/stock`. *Alternativa:* añadirla a la cabecera y quitar otra. Descartada: decide la jerarquía de la navegación, que es del change 15. *Coste:* la página principal de la tienda no está en la cabecera hasta entonces; se anota en el roadmap.

### D-2. Filtrado en cliente sobre una sola carga

Se añade a `ProductsService` un método que devuelve **todas las piezas activas** con la misma consulta y normalización que `getProductsByCategory`, sin filtro de categoría, y que **lanza** ante error. La página carga piezas y categorías **una vez** (en paralelo), guarda la categoría activa en un `signal<string | null>` y deriva las piezas visibles con un `computed` por `product.category?.slug`. Sin recarga ni esqueleto por filtro. *Alternativa:* llamar a `getProductsByCategory` en cada pulsación. Descartada: un viaje por pulsación, un esqueleto que parpadea y el filtro «Todos» que igualmente necesita el método sin límite. *Coste:* con un catálogo grande la carga inicial crece; el catálogo son decenas de piezas, no miles, y se revisaría con paginación en un change aparte.

### D-3. Qué categorías se muestran

«Todos» + `pendientes`, `colgantes`, `pulseras`, `earcuff`, `chokers`, en el orden de `sort_order` que devuelve `getCategories()` **filtrado por una lista blanca de slugs** en una constante de la feature. Anillos y llaveros existen en la base pero no se muestran, y «Tocados y diademas» no existe como categoría. Una pieza de una categoría fuera de la lista **sí aparece en «Todos»** (el filtro no oculta inventario). Nombre visible por slug con `jewelry.categories.<slug>` y el `name` de la base como respaldo, según `catalog-data-model` D-3. *Alternativa:* mostrar todo lo que devuelva `getCategories()`. Descartada: mostraría anillos y llaveros sin que Ester lo haya decidido. Decisión abierta (proposal).

### D-4. Tarjeta propia de la feature; la compartida queda para otro change

`JewelryCard` presentacional (`piece = input.required<Product>()`, `categoryLabel`, `whatsappUrl`), con `app-badge` para la insignia y `NgOptimizedImage` con `fill` y `sizes`. `ProductCard` no sirve (sin i18n, con «Añadir al carrito», el badge de stock y `showImage` solo en navegador) y no se modifica. La unificación de las tres copias se propone como change aparte. *Coste:* una cuarta tarjeta temporal, la misma deuda que `tote-bags-page` D-2 anotó.

### D-5. No se afirma nada que Ester no haya confirmado

Se omiten la insignia «Entrega inmediata», «listas para enviar en 24 horas» y la etiqueta «Listo para envío» de las 23 tarjetas. La tarjeta pinta `product.badge` (texto de la base, **sin Transloco**: la base lo guarda en un solo idioma, ver `catalog-data-model` D-2) solo si existe. La nota en cursiva de cada tarjeta es relleno del generador: se pinta `description` si existe. Si Ester confirma plazos, entran como texto nuevo, sin cambiar la estructura.

### D-6. «Pedir por WhatsApp» es un ancla, y no se toca `app-button`

`app-button` solo renderiza `<button>`: un `<a href>` con `target="_blank"` y `rel="noopener noreferrer"` es semánticamente lo correcto y funciona sin JavaScript y en SSR. Las clases del CTA se copian a una constante de la feature (`jewelry-cta.const.ts`); es la tercera copia (`hero.const.ts`, `workshop.const.ts`) y el ROADMAP ya recoge que `app-button` necesita un modo ancla: **se anota, no se hace aquí** (otro componente base en el mismo change rompe la regla de `config.yaml`). El texto accesible incluye «se abre en pestaña nueva» (clave `jewelry.newTab`, como `contact.newTab`).

El mensaje se compone con una función pura `composePieceMessage(labels, piece)` (patrón de `customize-message.ts`): saludo, nombre, categoría y precio formateado, en el idioma activo, unidos por saltos de línea y sin tope de longitud (es corto). Claves `jewelry.draft.*`. El número viene de `environment.contact.whatsappNumber` y la URL de `buildWhatsAppUrl`. **Texto de marcador**, lo revisa Ester.

### D-7. Estados como en `FeaturedProducts`

`state = signal<'loading' | 'ready' | 'error'>`, `isEmpty` derivado (`ready` y cero piezas **visibles con el filtro actual**), esqueleto `aria-hidden`, error con `role="alert"` y región viva `sr-only` persistente y vacía que se rellena solo tras `afterNextRender` (no se anuncia nada al entrar). Si **cualquiera** de las dos lecturas (piezas o categorías) falla, el estado es `error`: nunca se pinta una estantería vacía por un fallo. La cabecera y la banda final están siempre.

### D-8. Imagen y SSR

Las fotos de producto van por `NgOptimizedImage` con `fill` y `sizes`; si falla la carga, hueco con `jewelry.image_missing` (conjunto de ids rotos, como `FeaturedProducts`). La carga de datos arranca en `ngOnInit` y **no se espera en el prerender**: el HTML prerenderizado contiene la cabecera, los filtros y el estado de carga. `scripts/check-ssr.mjs` usa dos marcadores de **i18n** (el `h1` y el párrafo), nunca de la base, porque Supabase puede fallar en el build. La banda final usa `rc-relax.png` como marcador (D8) con `ngSrc`, ancho y alto.

### D-9. Portada y navegación

`ELEMENT_CARDS` (`features/home/consts/botanical-elements.const.ts`) apunta sus tarjetas de joyería a `/joyeria` en lugar de `/stock`, con sus tests (`category-tabs.spec.ts`, `home.spec.ts`). Los tests `not.toContain('/joyeria')` de `navbar.spec.ts` (L150) y `footer.spec.ts` (L140) se invierten: `/joyeria` **sí** está en el pie y **no** en la cabecera. Se actualizan los comentarios de `navbar.const.ts`, `footer.const.ts` y `footer.html`.

## Risks / Trade-offs

1. **Los filtros miden 24 px** (el primitivo `app-chip`), frente a los ~36 del frame y a los 44 px de las acciones. Cumplen SC 2.5.8 (24 px con separación) pero no la recomendación de 44. → Se asume por ahora; ampliar el área táctil del chip es un cambio del primitivo, aparte. Los enlaces de acción sí miden 44.
2. **Las piezas de producción son de relleno** (cinco, con `picsum.photos`): la página se verá pobre y sus fotos no son de la pieza. → Es D8. Los tests no afirman sobre nombres ni importes de la base (guardián de `catalog-data-model`).
3. **Insignia sin traducir.** `product.badge` es un solo idioma. → Aceptado; si se pide inglés, `badge_key` en un change posterior.
4. **Una carga con todo el catálogo.** → Aceptado para decenas de piezas; paginación si crece.
5. **Pedido por WhatsApp sin stock real.** Una pieza única puede estar ya vendida cuando llega el mensaje. → El pedido no se formaliza hasta hablar con la clienta; el stock real es del change 6.
6. **Una cuarta tarjeta y una tercera copia de las clases del CTA.** → Anotado en el roadmap como deuda; ver D-4 y D-6.
7. **Sin comparación con Figma.** Las medidas son de Stitch. → Cuando vuelva la cuota, `design-qa` compara con `3:3361`.

## Open Questions

- ¿Quiere Ester que Anillos y Llaveros aparezcan como filtros? (D-3). Cambia una constante, no la estructura.
- ¿Confirma Ester plazos de envío o «entrega inmediata»? (D-5). Cambia texto, no estructura.
