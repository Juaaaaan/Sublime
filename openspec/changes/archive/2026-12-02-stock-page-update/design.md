# Design

## Context

Estado de partida (ver `proposal.md`):

- `features/stock/` (`stock.ts` 37 líneas, `stock.html` 55, `stock.scss` vacío): tres booleanos sueltos (`items`, `isLoading`, `hasError`), cero Transloco, error vacío, spinner sin texto, `max-w-[1200px]`, CTA a `/contacto` con clases propias.
- `ProductCard` (`shared/components/product-card/`): solo la usa `/stock`. Ya usa `app-card-media` y mantiene la foto fuera del render de servidor. Tiene textos fijos y tres entradas/salidas que nadie usa (`isNew`, `showAddBag`, `addToBag`) más `stockStatus`.
- `ProductsService.getAvailableStock()` consulta `stock_items` con `status = 'available'`, **lanza** ante error y **no** pasa el producto por `normalizeProduct`. La RLS solo da SELECT con `available`; hay cinco unidades.
- `/joyeria` (change 5) dejó resueltos: estado de tres valores, región viva persistente tras `afterNextRender`, esqueleto, `priority` en las primeras tarjetas, banda final con `rc-relax.png`.
- Stitch no es accesible desde los subagentes: este documento vuelca las medidas.

## Goals / Non-Goals

**Goals:**
- Reproducir la estructura de la pantalla `769f50ea…` con tokens del proyecto y datos reales.
- Estados accesibles, texto traducido, error distinto de vacío.
- No afirmar nada que Ester no haya confirmado.

**Non-Goals:** esquema, carrito, filtros, detalle, banda compartida, cabecera. Ver `proposal.md`.

## Medidas de la pantalla de Stitch y su traducción a tokens

HTML leído verbatim. La configuración del frame redefine los radios (`lg` 24 px, `xl` 32) y usa fuentes serif que el proyecto no tiene: **se traduce, no se copia**. El marco de tarjeta es el mismo que ya midió `/joyeria`.

| Zona | Stitch | Traducción |
| --- | --- | --- |
| Contenedor | `pt-32 pb-xl px-margin-safe max-w-[1200px] mx-auto` | `mx-auto max-w-content px-margin-safe pb-xl pt-lg`; el `pt-32` compensa la cabecera fija del frame, aquí el layout ya reserva su alto |
| Cabecera | `mb-lg space-y-md text-center md:text-left` | `mb-lg flex flex-col gap-md text-center md:text-left` |
| Insignia «Immediate Delivery» | pastilla verde, 10 px | **No se implementa** (D-4, D12) |
| `h1` | `text-h1` «Available Stock» | `text-h2 tracking-h2 md:text-h1 md:tracking-h1 text-deep-moss`; 32 px en móvil, 48 desde `md:` (precedente de `/joyeria`). Texto «Stock disponible» / «Available stock» |
| Párrafo | `body-lg … max-w-2xl`, «…ready to ship within 24 hours» | `text-body-lg text-on-surface-variant max-w-2xl`, **sin plazo** |
| Filtros | no hay | no hay |
| Rejilla | `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter` | igual; hoy la página tiene `md:grid-cols-2 lg:grid-cols-4` (pasa de 1/2/4 a 1/2/3/4) |
| Tarjeta | `flex flex-col space-y-sm bg-surface-container-lowest p-base rounded-lg border border-outline-variant/30` | `flex h-full flex-col gap-sm rounded-lg border border-outline-variant bg-surface-container-lowest p-xs` (idéntica a `JewelryCard`) |
| Foto | `aspect-[4/5] rounded-lg overflow-hidden bg-surface-container`, zoom `scale(1.05)` a 700 ms | `app-card-media` 4:5, `rounded-lg bg-surface-container-low`, zoom `duration-700` con `motion-safe` |
| Etiqueta «Ready to Ship» | arriba a la derecha, blanca translúcida | **Se sustituye** por `app-badge` con `product.badge`, arriba a la izquierda, solo si existe (D12) |
| Cuerpo | `px-base pb-base space-y-1` | `flex flex-1 flex-col gap-1 px-xs pb-xs` |
| Nombre | `font-h3 text-body-lg` | `<h3 class="text-body-lg font-semibold text-on-surface">` |
| Serie/colección | `label-sm 11px uppercase tracking-wider` | `text-label-sm font-semibold uppercase tracking-label text-on-surface-variant`; 11 px no está en la escala: 12 |
| Precio | `font-body-md` «$84.00» | `text-body-md font-semibold text-deep-moss`, `formatCurrency` con el idioma activo → «84,00 €» |
| Botón «Quick Buy» | `px-sm py-2 bg-primary rounded-full 10px` | **No se implementa** (change 7). La fila del precio queda solo con el precio |
| Banda final | `mt-xl py-lg px-lg bg-surface-container rounded-xl flex md:row gap-lg border border-outline-variant/20` | `mt-xl flex flex-col items-center gap-lg rounded-lg border border-outline-variant bg-surface-container p-md md:flex-row md:p-lg`. **Es clara**, no Deep Moss como la de `/joyeria` |
| Título de banda | `font-h2 text-h2` | `text-h2-mobile md:text-h2 tracking-h2 text-on-surface` |
| Texto de banda | `body-md`, max-w-lg | `text-body-md text-on-surface-variant max-w-lg`; **sin «envío inmediato»** |
| Botón de banda | `px-lg py-sm bg-primary rounded-full uppercase tracking-widest` | ancla con las clases de CTA del primitivo, `bg-deep-moss text-on-primary rounded-field px-cta-x py-cta-y text-cta uppercase tracking-cta` (44 px de alto) |
| Imagen de banda | `w-full md:w-1/3 aspect-square rounded-xl shadow-lg`, manos vertiendo resina | `w-full md:w-1/3 aspect-square rounded-lg object-cover`, sin `shadow-lg` (prohibido); foto local `rc-relax.png` como marcador |

## Decisions

### D-1. Se reescribe `ProductCard`; no se crea `StockCard`

`ProductCard` solo tiene un consumidor, y su marco debe ser el de la pantalla. Una `StockCard` dentro de la feature dejaría `ProductCard` huérfana y una quinta copia. Se reescribe con `input.required<Product>()`, `app-card-media` (4:5, con su respaldo traducido), `app-badge` para `product.badge`, `<h3>`, colección, precio con `formatCurrency` y el idioma de `LangDetectorService` (como `JewelryCard`) y **ninguna acción**. `isNew`, `showAddBag`, `addToBag` y `stockStatus` desaparecen (propuesta P2; lo confirma el usuario). La foto sigue sin pintarse en servidor (requisito vigente). Los textos del respaldo y del `alt` salen de `product.image_missing` y `product.image_alt` (claves compartidas, no de la feature).

### D-2. `getAvailableStock()` pasa por `normalizeProduct`

`items.map(i => ({ ...i, product: normalizeProduct(i.product) }))`. No cambia el contrato `StockItem` ni la consulta. Sin esta normalización, `getPrimaryImage` puede elegir una foto que no es la primera por `sort_order`, y `badge` puede llegar `undefined`. Test del servicio con datos propios.

### D-3. Estados como en `/joyeria`

`state = signal<'loading' | 'ready' | 'error'>`, `isEmpty` derivado (`ready` y cero piezas), esqueleto de cuatro tarjetas `aria-hidden` con `animate-pulse`, error con `role="alert"`, región viva `sr-only` persistente que se rellena tras `afterNextRender` (vacía en el servidor), y la carga arranca en `ngOnInit`. Sustituye a `isLoading` y `hasError` y obliga a reescribir `stock.spec.ts`. La banda final se pinta en los cuatro estados.

### D-4. Qué no se afirma (D12)

Se omiten la insignia «Entrega inmediata», «listo para enviar en 24 horas», la etiqueta «Listo para envío» y «envío inmediato» de la banda. La descripción SEO actual («…sin esperar a su elaboración») también afirma un plazo y se reescribe. Un test comprueba en es y en que ninguna cadena de la página contiene esas fórmulas. Si Ester las confirma, es un cambio de texto.

### D-5. La banda va a `/personaliza` (propuesta P1)

La pantalla dice «Start Custom Order» y el copy habla de encargos a medida. `/personaliza` es el formulario de encargo y construye el mensaje de WhatsApp; `/contacto` es genérico. El requisito vigente lo permitía («`/contacto` o punto de entrada equivalente»). Si el usuario prefiere `/contacto`, cambia un `routerLink` y una clave de texto.

### D-6. Texto y claves

`stock.*` nuevas, paritarias es/en: `hero.title`, `hero.lead`, `shelf.title`, `states.loading`, `states.empty`, `states.emptyHint`, `states.error`, `band.title`, `band.text`, `band.cta`, `band.image_alt`; `product.image_missing` y `product.image_alt`; `seo.stock.description` reescrita. El texto del título de la pantalla (`Stock disponible`) y los demás son de marcador y entran en la tabla del roadmap.

### D-7. Medidas y pruebas

`e2e/stock-layout.spec.ts` intercepta `rest/v1/stock_items` con `page.route`, mide a 1440, 1024 y 390 px (contenedor y padding, columnas 4/3/1, alto de la CTA ≥ 44 px, sin desbordamiento, h1 de 48/32 px, orden de foco y anillo) y repite el caso de error. `scripts/check-ssr.mjs` suma `/stock` con marcadores de i18n (nunca de la base). Los tests no afirman nombres ni importes de Supabase (guardián de `catalog-data-model`); si `stock.spec.ts` o `product-card.spec.ts` usan datos de pieza, se añaden a la lista del guardián.

## Risks / Trade-offs

1. **Cinco piezas de relleno** con fotos de `picsum.photos` (D8): la página se verá pobre. → Es D8; los tests no afirman sobre ellas.
2. **Sin comparación con Figma** (`3:2550`). → Cuando vuelva la cuota, `design-qa` compara.
3. **Se retiran tres requisitos de `product-card`.** Si el change 7 los necesita, los reescribe con texto traducido. → Documentado en el delta (REMOVED con migración).
4. **La banda de `/stock` es clara y la de `/joyeria` oscura**, y comparten estructura. → Dos copias hasta el change de banda compartida (non-goal).
5. **`/stock` sigue en la cabecera con siete enlaces.** → Sin cambio; la cabecera es del change 15.
6. **Insignia sin traducir** (`product.badge` es un solo idioma). → Aceptado, como en `/joyeria`.

## Open Questions

- P1 (destino de la banda) y P2 (retirar la API muerta de `ProductCard`). Ver `proposal.md`.
- ¿Confirma Ester plazos o «entrega inmediata»? (D-4). Cambia texto, no estructura.
