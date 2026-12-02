# Proposal

## Why

La fila 5 del roadmap pide `/joyeria`. La joyería es la línea de producto principal de Sublime y hoy no tiene página propia: `/stock` lista solo las unidades únicas disponibles, las tarjetas de categoría de la portada apuntan a `/stock` (decisión D-3 de `home-redesign`: no se enlazan páginas que no existen, con un comentario «cuando exista `/joyeria`») y `/joyeria` cae en el comodín de `app.routes.ts` y redirige en silencio a la portada.

El change 4 `catalog-data-model` ya dejó listo el terreno: categorías con orden, `Product.badge`, `getProductsByCategory` y `getCategories`, y el estado de error distinto del de estantería vacía. Falta la página que los usa.

## What Changes

- **Ruta `/joyeria`** con `loadComponent`, `data: { seo: 'jewelry' }`, título y descripción por Transloco en es y en, y entrada en `e2e/routes.ts`, `scripts/check-ssr.mjs` y `public/sitemap.xml`.
- **Cabecera** con un único `<h1>` («Joyería») y un párrafo de presentación.
- **Filtro por categoría**: «Todos» y las cinco categorías del roadmap (pendientes, colgantes, pulseras, earcuff, chokers) como `app-chip` interactivos con `aria-pressed`. El filtro es en cliente sobre una sola carga.
- **Rejilla de tarjetas** de 1, 2, 3 y 4 columnas según el ancho (`sm:`, `lg:`, `xl:`), con la estructura de la pantalla: foto 4:5, insignia, nombre, categoría, descripción, precio y botón «Pedir por WhatsApp».
- **«Pedir por WhatsApp»**: ancla a `wa.me` con un mensaje que nombra la pieza, su categoría y su precio. Es el único camino de compra hasta el change 7 (carrito).
- **Banda final** «¿No encuentras lo que buscas?» con botón a `/contacto` e imagen de marcador.
- **Datos**: un método nuevo en `ProductsService` para leer todas las piezas activas (hoy solo hay `getFeaturedProducts(limit)` y por categoría). **Sin cambios de esquema.**
- **Estados** de carga, vacío y error distintos, con región viva, como `FeaturedProducts`.
- **Puntos de entrada**: «Joyería» en el **pie** (no en la cabecera, ver decisiones) y las tarjetas de categoría de la portada pasan de `/stock` a `/joyeria`.
- Los dos tests que afirman `not.toContain('/joyeria')` (`navbar.spec.ts`, `footer.spec.ts`) y los comentarios que dicen que «Joyería llega con el change 5» se actualizan.
- Todo el texto nuevo por Transloco, claves paritarias es/en.

## Capabilities

### New Capabilities
- `jewelry-page`: qué ofrece `/joyeria` —cabecera con un `<h1>`, filtro por categoría accesible, rejilla de piezas con precio en formato local, insignia desde la base, pedido por WhatsApp, estados de carga, vacío y error, y banda de contacto— y qué no debe afirmar (plazos de envío, entrega inmediata) mientras Ester no los confirme.

### Modified Capabilities
<!-- Ninguna. `site-navigation` lista las secciones con página sin enumerarlas; si al revisarlo las
     enumera, pasa a ser una capacidad modificada. -->

## Frames

- Stitch **`250aad3d5b2f4c9da1dd6759a333a0b3`**, «Joyería - Sublime Craft Art» (4322 px de alto), **confirmada por el usuario** como la pantalla WEB de la página. Frame Figma equivalente del roadmap: `3:3361`.
- **No** es la pantalla «Joyería - Sublime Craft Art (Carrito Interactivo)» (`a43f8925c015467685ce354e8c22e958`, Figma `3:750`, 8630 px): mezcla catálogo y carrito y pertenece al change 7.
- Figma sigue sin cuota: **no se ha comparado con el frame**. Las medidas son las del HTML de Stitch.
- Cabecera, pie y navegación del HTML no son de la página: ya los pone el layout. Se implementa solo el `<main>`.

## Non-goals

- **Esquema de Supabase.** Ni migración ni `apply_migration`; el esquema es del change 4.
- **Carrito, «añadir», descuentos y envío** (change 7). El botón de cada tarjeta no añade nada.
- **Página de detalle de pieza** y cualquier ruta `/joyeria/<slug>`.
- **Búsqueda, ordenación y paginación.**
- **Fotos reales** (D8).
- **Extraer una tarjeta compartida** que unifique `ProductCard`, `FeaturedProducts` y `ToteBagCard`, ni tocar `app-button` para que sepa ser enlace: se anotan como cambios aparte (ver design D-4 y D-6).
- **Enlace en la cabecera.** Con siete enlaces el logo ya se parte; la revisión de la cabecera es del change 15.
- Revisión móvil completa (change 15): la rejilla apila y los chips envuelven, y nada más.

## Decisiones pendientes

Las que dependen de Ester **no se resuelven aquí y no se inventan**:

- **Afirmaciones de servicio.** La pantalla dice «Entrega inmediata», «listas para enviar en 24 horas» y pone «Listo para envío» en las 23 tarjetas. Nadie ha confirmado ninguna. *Recomendación: omitirlas, como se hizo con «Te respondo en menos de 24 h» en talleres; la tarjeta solo pinta `product.badge` si existe.* Si Ester las confirma, es un cambio de texto.
- **Anillos, llaveros y «Tocados y diademas».** El roadmap lista cinco categorías; la pantalla muestra además Anillos y Tocados y diademas. Anillos y llaveros existen en la base (2 productos); tocados no existe. *Recomendación: solo las cinco del roadmap hasta que Ester decida.*
- **Cabecera de la web.** *Recomendación: `/joyeria` solo en el pie hasta el change 15, como Talleres; la portada la enlaza desde sus tarjetas.*
- **Precios y nombres.** Los 23 de la pantalla son del generador; los reales vienen de la base, que hoy tiene cinco piezas de relleno con fotos de `picsum.photos` (D8).
- **Imagen de la banda.** La de Stitch es de manos vertiendo resina, generada. *Recomendación: foto local existente como marcador hasta D8.*
- **Mensaje de WhatsApp de pieza** (saludo y fórmula): texto de marcador, lo revisa Ester.
