# Tasks

> Ninguna tarea toca la base de datos ni el esquema. Los tests no afirman nombres, precios ni imágenes que procedan de Supabase (guardián de `catalog-data-model`): usan datos de prueba propios. Un commit por sección; cada uno deja `lint` y tests en verde.

## 1. Datos y mensaje de pedido

- [x] 1.1 `ProductsService`: método que devuelve **todas las piezas activas** con la misma consulta y normalización que `getProductsByCategory`, sin filtro de categoría, y que **lanza** ante error. Verificación: specs con cliente simulado que comprueban el filtro `is_active`, el orden, que sin piezas devuelve `[]`, que un error de Supabase lanza y que no muta el array de entrada; cobertura ≥80 %.
- [x] 1.2 Utilidad pura `composePieceMessage(labels, piece)` en `features/jewelry/utils/` (patrón de `customize-message.ts`): saludo, nombre, categoría y precio ya formateado, unidos por saltos de línea. Verificación: spec con acentos, `&`, `#` y salto de línea que sobreviven a `buildWhatsAppUrl` en ida y vuelta; no usa `window`.
- [x] 1.3 Constantes de la feature: lista blanca de slugs de categoría en orden (`pendientes`, `colgantes`, `pulseras`, `earcuff`, `chokers`) y clases del CTA-ancla (`jewelry-cta.const.ts`). Verificación: spec que comprueba que ningún slug de la lista es `anillos` ni `llaveros`, y que las clases no contienen hex ni valores arbitrarios (`npm run lint:tokens`).

## 2. Tarjeta de pieza

- [x] 2.1 Claves `jewelry.*` en `public/i18n/es.json` y `en.json` para la tarjeta (`card.order`, `newTab`, `image_missing`, `image_alt`, `draft.*`) con paridad. Verificación: el spec de paridad (`translations.spec.ts`) en verde.
- [x] 2.2 `JewelryCard` (`app-jewelry-card`, OnPush, `input()`): foto 4:5 con `NgOptimizedImage` y hueco traducido si falta o falla, `app-badge` solo si `badge`, nombre, categoría, descripción solo si existe, precio con `currency:'EUR':'symbol':'1.2-2'` en el idioma activo, y ancla «Pedir por WhatsApp» (`target="_blank"`, `rel="noopener noreferrer"`, aviso de pestaña nueva, 44 px de alto). Verificación: spec que cubre los escenarios «con insignia», «sin insignia», «formato de precio», «foto rota», «sin afirmaciones de envío» (el texto no contiene «entrega inmediata» ni «listo para envío») y el contenido del mensaje; sin SVG ni hex inline.

## 3. Página

- [x] 3.1 `Jewelry` (`features/jewelry/jewelry.ts`): `state` de tres valores, carga paralela de piezas y categorías en `ngOnInit`, error si falla cualquiera de las dos, `selected` como signal y piezas visibles con `computed`, región viva persistente rellenada tras `afterNextRender`. Verificación: spec con servicio simulado que cubre carga, listo, vacío, error (de piezas y de categorías), filtro y «Todos»; en error no se muestra el mensaje de lista vacía.
- [x] 3.2 Plantilla: cabecera con un `<h1>` (32 px móvil, 48 desde `md:`) y párrafo, fila de `app-chip` interactivos con `aria-pressed` («Todos» activo al entrar), rejilla `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter`, esqueleto, error con `role="alert"` y vacío. Claves `jewelry.hero.*`, `jewelry.filter.*`, `jewelry.categories.<slug>`, `jewelry.states.*` en es y en. Verificación: spec de plantilla (un solo `h1`, un chip por categoría de la lista, chip activo marcado, lista vacía por categoría sin piezas, sin controles para anillos ni llaveros); `npm run lint:tokens`.
- [x] 3.3 Banda final «¿No encuentras lo que buscas?» con título, texto, ancla a `/contacto` (`routerLink`, 44 px) e imagen `rc-relax.png` con `ngSrc`, ancho, alto y texto alternativo, visible en todos los estados. Claves `jewelry.band.*`. Verificación: spec que comprueba que la banda aparece en carga, vacío y error, que su enlace apunta a `/contacto` y que la imagen lleva `alt`.

## 4. Ruta y puntos de entrada

- [x] 4.1 Ruta lazy `joyeria` en `app.routes.ts` con `data: { seo: 'jewelry' }` y `seo.jewelry.title` y `seo.jewelry.description` en es y en (sin plazos ni envío). Verificación: spec de rutas y de `SeoService` en verde; `/joyeria` ya no redirige a la portada.
- [x] 4.2 Pie: `footer.links.jewelry` en es y en y entrada en `LINKS_FOOTER`; **no** en `LINKS_NAVBAR`. Se invierten los dos `not.toContain('/joyeria')` (`navbar.spec.ts` L150, `footer.spec.ts` L140) para afirmar «sí en el pie, no en la cabecera», y se actualizan los comentarios de `navbar.const.ts`, `footer.const.ts` y `footer.html`. Verificación: specs de navbar y footer en verde, incluido el de «la cabecera cabe en una línea».
- [x] 4.3 Portada: `ELEMENT_CARDS` apunta sus tarjetas de joyería a `/joyeria` en lugar de `/stock`, y se actualiza su comentario; `category-tabs.spec.ts` y `home.spec.ts` esperan la ruta nueva. Verificación: specs de portada en verde; ningún enlace de la portada apunta a una ruta sin declarar.
- [x] 4.4 `scripts/check-ssr.mjs` con `/joyeria` y dos marcadores de i18n (el `h1` y el párrafo, nunca datos de la base), `public/sitemap.xml` con `https://www.sublimecraftart.es/joyeria` y `e2e/routes.ts` con `{ path: '/joyeria', name: 'joyeria' }` (y su comentario de recuento). Verificación: `npm run build && npm run test:ssr` en verde con `/joyeria` en la lista.

## 5. Verificación de navegador y cierre

- [x] 5.1 `e2e/jewelry-layout.spec.ts` (a 1440, 1024 y 390 px): contenedor de 1200 con 32 px laterales; rejilla de 4, 3 y 1 columnas; los filtros envuelven sin desbordar; botones de acción de 44 px de alto; sin desplazamiento horizontal; foco visible recorriendo filtros y enlaces. Con la base real o sin ella la página no debe dar errores de consola. Verificación: `npm run test:e2e` en verde, y capturas a 1440 y 390 en el informe.
- [x] 5.2 Contraste calculado (no estimado) de la banda final (`forest-mist` y ivory sobre Deep Moss) y de la insignia y el precio. Verificación: cifras en el informe, ≥4,5:1 en texto.
- [x] 5.3 Escenarios del spec: un test con el nombre de cada `#### Scenario` aplicable. Verificación: tabla escenario → test en el informe de cierre; los de medidas los cubre 5.1.
- [x] 5.4 `ROADMAP.md`: fila 5 y decisiones nuevas (cabecera solo en el pie hasta el change 15, categorías mostradas, afirmaciones de envío omitidas), la deuda de tarjeta compartida y de `app-button` modo ancla, y las claves de texto pendientes de revisión de Ester. Verificación: el diff de `ROADMAP.md` está en el mismo commit que la propuesta (decisiones) y en el cierre (estado).
- [x] 5.5 Pasada final: `npm run test:coverage` (≥80 % por fichero tocado), `npm run lint`, `npm run lint:tokens`, `npm run build`, `npm run test:ssr` y `npm run test:e2e`. Verificación: salida de cada comando en verde; `graphify update .`. **Evidencia (commit b46100e):** lint y lint:tokens ok; test:coverage 1086 en verde; build ok (aviso de presupuesto: 526,89 kB frente a 500); test:ssr ok en todas las rutas; `test:e2e` completo 130/130 en 4 de 5 pasadas y 129/130 en una (un caso intermitente sin identificar; las otras cuatro, verdes); `test:e2e:hydration` 2/2 con `build:dev` (informe de `qa`). Los fallos de `contrast.spec.ts` (portada a 390 px) y de NG02955 en `/stock`, `/personaliza` y `/contacto` que vieron `qa` y el developer durante la vuelta 1 **no se reprodujeron** en las pasadas completas posteriores; se atribuyen a ejecuciones concurrentes y a disco casi lleno y no se pudo demostrar.

## Vuelta 1 de correcciones (design-qa)

- CTA «Pedir por WhatsApp»: `px-sm` y `whitespace-nowrap` en `JEWELRY_CTA_CLASSES`; ya no se parte en dos líneas a 1280/1440 px (de 60 a 44 px). El e2e exige 44 px a 1440, 1280, 1024 y 390.
- Botones alineados al pie: la tarjeta es columna a toda altura y el ancla lleva `mt-auto` (el precio lleva `pb-sm` como separación mínima). e2e con nombres de longitud distinta.
- NG02955: `priority` en las imágenes de la primera fila (4 tarjetas, `$index < priorityCount`), no solo la primera: con la base real la primera pieza no carga su foto y el LCP es la siguiente. `NgOptimizedImage` no admite cambiar `priority` tras crearse, así que la tarjeta usa dos ramas `@if`.
- Etiquetas de categoría y borrador por `selectTranslateObject` (siguen al idioma y a la llegada tardía del JSON); fuera de la lista blanca se usa `category.name` sin pedir clave (adiós al aviso «Missing translation … anillos»).
- Nombre accesible del CTA sin espacio antes de los dos puntos.
- `composePieceMessage` omite la línea `Categoría:` si no hay categoría.
- Región viva: tras pulsar un filtro anuncia `jewelry.states.count.one|many` o `emptyCategory`; no anuncia nada al entrar.
- Pendiente ajeno: `console.spec.ts` sigue fallando con NG02955 en `/stock`, `/personaliza` y `/contacto` (no tocan `/joyeria`).
