# Proposal

## Why

La fila 6 del roadmap pide `/stock` «según el nuevo diseño». Hoy la página funciona pero está a medio hacer: **todo su texto está escrito a mano en español** (sin Transloco, así que `/en/stock` muestra español), el estado de error es un bloque vacío con el comentario «el texto y el diseño son del change 6», el indicador de carga es un spinner sin texto accesible, el contenedor usa `max-w-[1200px]` arbitrario (deuda del roadmap) y la tarjeta (`ProductCard`) es una cuarta copia con textos fijos («Sin imagen», «Disponible», «NEW», «AÑADIR AL CARRITO») y botones que ningún sitio usa.

El change 4 `catalog-data-model` ya dijo que los changes 5, 6 y 13 adoptarían el modelo; el 5 (`/joyeria`) dejó los patrones de estados, región viva, esqueleto y `app-card-media`. Falta ponerlos aquí.

## What Changes

- **`/stock` reescrita** con la estructura de la pantalla de Stitch «Stock Disponible»: cabecera con un único `<h1>` y un párrafo, rejilla de 1, 2, 3 y 4 columnas y banda final de encargo. **Sin filtros** (la pantalla no los tiene).
- **Estados** `loading | ready | error` con esqueleto `aria-hidden`, error con `role="alert"` distinto del vacío y región viva `sr-only` persistente, como `/joyeria`. Sustituye a `isLoading` y `hasError`.
- **Todo el texto por Transloco**, claves `stock.*` nuevas con paridad es/en.
- **`ProductCard` rediseñada** con el marco de la tarjeta de Stitch (el mismo que `/joyeria`): foto 4:5 con `app-card-media`, `product.badge` como insignia, nombre en `<h3>`, colección, precio con el formato del idioma activo y sin botón de compra. Se **eliminan** el `STOCK_BADGE_MAP` fijo, `isNew`, `showAddBag` y `addToBag`, que no usa nadie (ver decisión pendiente P2).
- **`ProductsService.getAvailableStock()`** pasa cada producto por `normalizeProduct` (imágenes ordenadas por `sort_order`, `badge` a `null`). El contrato de `StockItem` no cambia.
- **Banda final** «¿No encuentras lo que buscas?» con botón de encargo e imagen de marcador (la de `/joyeria`).
- **SEO**: `seo.stock.description` se reescribe sin el plazo «sin esperar a su elaboración», que nadie ha confirmado.
- **Comprobaciones**: marcadores de `/stock` en `scripts/check-ssr.mjs` (hoy no los tiene) y `e2e/stock-layout.spec.ts` con medidas a 1440, 1024 y 390 px.
- Se salda la deuda `max-w-[1200px]` de `stock.html` (`max-w-content`).

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `stock-page`: la rejilla pasa a 1, 2, 3 y 4 columnas con tarjeta de nombre, colección, precio e insignia; el estado vacío y el de carga pasan a ser textos traducidos y accesibles; aparece el estado de error distinto del vacío; la banda de encargo conserva su sitio, con destino y texto nuevos; el texto no afirma plazos ni envío.
- `product-card`: la tarjeta muestra la insignia de la base, un `<h3>` y el precio en el idioma activo, y deja de tener insignia de disponibilidad, insignia «NEW» y acción de añadir al carrito (REMOVED: ninguna página las usa; el carrito del change 7 definirá la suya).

## Frames

- Stitch **`769f50ea804146e0a13a47f34819e2ed`**, «Stock Disponible - Sublime Craft Art» (2560 × 4076 px), frame Figma `3:2550`. Es la única pantalla de Stitch con ese título.
- Figma sigue sin cuota: **no se ha comparado con el frame**. Las medidas son las del HTML de Stitch, volcadas en `design.md`.
- Cabecera, pie y navegación del HTML no son de la página: ya los pone el layout. Se implementa solo el `<main>`.

## Non-goals

- **Esquema de Supabase.** Ni migración ni SQL; solo lectura. No hace falta el agente `data`.
- **Carrito y «Compra rápida»** (change 7). La pantalla pone un botón en cada tarjeta; aquí no hay ninguno.
- **Filtros, búsqueda, ordenación y paginación.**
- **Página de detalle de pieza.**
- **Fotos reales** (D8).
- **Extraer una banda final compartida** entre `/joyeria` y `/stock`, ni unificar las demás tarjetas: cambio aparte.
- **Cabecera de la web.** `/stock` ya está en ella; la revisión de la cabecera es del change 15.
- **Estados «reservado» y «vendido».** `getAvailableStock()` solo trae `available` (la RLS de `stock_items` solo da SELECT con ese estado).

## Decisiones pendientes

Dos necesitan al usuario; el resto son recomendaciones que se aplican salvo que se diga lo contrario.

- **P1. Destino del botón de la banda.** El spec vigente lo manda a `/contacto` («Solicitar encargo»); la pantalla dice «Start Custom Order». *Recomendación: `/personaliza`*, que ya existe y es el formulario de encargo con el mensaje de WhatsApp compuesto. Cambia un requisito vigente.
- **P2. Retirar de `ProductCard` lo que no usa nadie** (`isNew`, `showAddBag`, `addToBag`, insignia de disponibilidad). *Recomendación: retirarlo*; son textos fijos en español y código muerto, y el carrito (change 7) volverá a pedir una acción con su propio diseño. Alternativa: dejarlo y traducirlo, a costa de mantener tres requisitos sin consumidor.
- **Afirmaciones de servicio** («Entrega inmediata», «listas para enviar en 24 horas», «Listo para envío»). Aplica D12: se omiten hasta que Ester las confirme. No se vuelve a preguntar.
- **Texto de cabecera y de banda.** Es de marcador; entra en la tabla de «texto pendiente de revisión» del roadmap.
- **Imagen de la banda.** La de Stitch es generada; foto local existente como marcador hasta D8.

## Impact

- `src/app/features/stock/` (ts, html, spec), `src/app/shared/components/product-card/` (ts, html, spec), `src/app/core/services/products/products.service.ts` (+ spec).
- `public/i18n/es.json` y `en.json` (`stock.*`, `seo.stock.description`).
- `scripts/check-ssr.mjs`, `e2e/stock-layout.spec.ts` (nuevo), `openspec/ROADMAP.md`.
- Sin dependencias nuevas, sin cambios de esquema.
