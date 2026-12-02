# Tasks

> Ninguna tarea toca la base de datos ni el esquema. Los tests no afirman nombres, precios ni imágenes que procedan de Supabase (guardián de `catalog-data-model`): usan datos de prueba propios. Un commit por sección, con lint y tests en verde.

## 1. Datos y texto

- [x] 1.1 `ProductsService.getAvailableStock()`: pasa el producto de cada fila por `normalizeProduct` (imágenes por `sort_order`, `badge` a `null`) sin cambiar la consulta ni `StockItem`; sigue lanzando ante error. Verificación: `products.service.spec.ts` con una fila de imágenes desordenadas y otra sin `badge`, y el caso de error existente en verde.
- [x] 1.2 `public/i18n/es.json` y `en.json`: claves `stock.*` (`hero.title`, `hero.lead`, `shelf.title`, `states.loading|empty|emptyHint|error`, `band.title|text|cta|image_alt`), `product.image_missing` y `product.image_alt`, y `seo.stock.description` reescrita sin plazo. Verificación: `translations.spec.ts` (paridad) en verde y ninguna cadena nueva con «entrega inmediata», «listo para envío», «24 horas», «immediate delivery» ni «ready to ship».

## 2. Tarjeta y página

- [x] 2.1 `ProductCard`: marco de `/joyeria` (borde, `p-xs`, foto 4:5 con `app-card-media`, `app-badge` con `product.badge`, `<h3>`, colección, precio con el idioma activo), sin acción, sin `cursor-pointer`; eliminar `isNew`, `showAddBag`, `addToBag`, `stockStatus` y `STOCK_BADGE_MAP`; la foto sigue sin pintarse en servidor. Verificación: `product-card.spec.ts` reescrito contra el delta de `product-card` (nombre en `h3`, colección con y sin, precio en es y en, insignia con y sin, respaldo traducido sin foto y con foto rota, sin botón ni enlace ni `tabindex`, sin foto en servidor).
- [x] 2.2 `Stock`: estado `'loading' | 'ready' | 'error'`, esqueleto `aria-hidden`, error con `role="alert"`, región viva persistente tras `afterNextRender`, cabecera con un `<h1>` y párrafo, `<h2 class="sr-only">` de la estantería, rejilla 1/2/3/4, `priority` en las cuatro primeras y banda final con `/personaliza`, imagen `rc-relax.png` con `NgOptimizedImage` y `alt` traducido; `max-w-content` en lugar de `max-w-[1200px]`; todo el texto por Transloco. Verificación: `stock.spec.ts` reescrito con un test por escenario del delta (carga, listo, vacío, error distinto del vacío, banda en los cuatro estados, un `h1`, jerarquía h1→h2→h3, idioma en, sin fórmulas de servicio, sin tarjetas rotas ante error); `npm test` y `npm run lint` en verde.

## 3. Comprobaciones

- [x] 3.1 `scripts/check-ssr.mjs`: añadir `/stock` con marcadores tomados de `stock.hero.*` en español (nunca de la base). Verificación: `npm run build && npm run test:ssr` lista `/stock` como renderizada en servidor.
- [x] 3.2 `e2e/stock-layout.spec.ts`: mide a 1440, 1024 y 390 px (contenedor y padding, columnas 4/3/1, CTA de 44 px, h1 de 48/32 px, sin desbordamiento horizontal), el recorrido con Tab y el estado de error, interceptando `rest/v1/stock_items`. Verificación: el test pasa y **falla** contra una versión con la CTA a 20 px.
- [x] 3.3 Specs afectados: `seo.service.spec.ts` si cambia lo que afirma de `/stock`, y `catalog-fixtures.guard.spec.ts` con los bundles de `stock.spec` y `product-card.spec` si usan datos de pieza. Verificación: `npm test` completo en verde.

## 4. Cierre

- [x] 4.1 `ROADMAP.md`: fila 6 con su estado, decisiones D13–D15 aceptadas (tarjeta compartida reescrita y API retirada, banda a `/personaliza`, D12 también aquí), claves nuevas en «texto pendiente de revisión» y deuda `max-w-[1200px]` saldada. Verificación: el diff de `ROADMAP.md` está en el commit de la propuesta (decisiones) y en el cierre (estado).
- [x] 4.2 Pasada final: `npm run test:coverage` (≥ 80 % por fichero tocado), `npm run lint`, `npm run lint:tokens`, `npm run build`, `npm run test:ssr`, `npm run test:e2e`, y `build:dev` + `test:e2e:hydration`; `graphify update .`. Verificación: salida de cada comando en verde. **Evidencia (commit 7901bae + merge de `develop`):** lint y lint:tokens ok; test:coverage 1100 en verde (stock.ts, product-card.ts y products.service.ts al 100 %); build ok (aviso de presupuesto: 526,13 kB frente a 500); test:ssr ok en todas las rutas (`/stock` 43 018 bytes); `test:e2e` completo 142/142; `build:dev` + `test:e2e:hydration` 2/2; `graphify update .`.

## Vuelta 1 de correcciones (tras qa y design-qa)

- Precio de `ProductCard` al pie: `mt-auto pt-sm` en el `<p>` del precio; todos los precios de una fila quedan a la misma distancia del borde inferior de su tarjeta. Cubierto por `product-card.spec.ts` y por `e2e/stock-layout.spec.ts` (1440, 1024 y 390 con nombres de distinta longitud y una pieza sin colección), comprobado mordiendo (sin `mt-auto` falla).
- Esqueleto de carga de `stock.html`: añadido `border border-outline-variant`, mismo marco que la tarjeta real (sin salto de 1px).
- Colección en dos líneas con `text-label-sm` (`line-height: 1`): **menor aceptado**. `JewelryCard` no usa ningún interlineado en su categoría, así que no hay token compartido en las tarjetas; no se inventa uno y se mantiene idéntica a `/joyeria`.
- Sin cambios (aceptados): padding móvil de 32 px, insignia sin traducir, centrado del error.
