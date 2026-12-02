# Proposal

## Why

La portada implementada era el frame `3:2905` («Home - Nueva Propuesta»), que **D1 descartó**. La definitiva es el frame `3:2`, la pantalla de Stitch `09d998926bb6412db558fd5451572a06`, «**WEB** Home - Sublime Craft Art (Edición Original + En el Taller)» —el criterio es el prefijo WEB—. La diferencia no es estética: la portada descartada es editorial y esconde las líneas de producto; la WEB pone **las tres líneas de producto en portada** —joyería, tote bags y talleres— y vuelve a mostrar piezas reales del catálogo. Sublime vende joyas; la portada que había no lo decía.

Al mapear el código apareció además que **buena parte de la portada no funcionaba**, y nadie se había dado cuenta porque no rompe nada visible:

1. **Los dos botones del hero no navegan.** `hero.ts` no importaba `RouterLink`, así que los `routerLink` eran atributos inertes: ni `href` ni destino. El segundo CTA, además, emitía un `output` que el componente nunca disparaba.
2. **El enlace «Ver todas las piezas» tampoco.** Mismo fallo en `featured-products.ts`.
3. **La portada no estaba traducida.** `category-tabs.html` y `brand-story.html` no usaban **ni una** clave de i18n: su texto estaba escrito en español en el marcado. Con el sitio ya bilingüe desde el change 2, media portada se quedaba en español.
4. **Las dos tarjetas del mosaico eran `<div [routerLink]>`**: enfocables, sin rol de enlace y **no activables con Intro** (WCAG 2.1.1).
5. **21 de 117 claves de i18n estaban muertas**, entre ellas `hero.headline`, `hero.subheadline`, `products.*` y `about.*`: los textos equivalentes estaban en duro.
6. **La imagen de producto rota no es un despiste de datos.** La URL se guarda ya **firmada** en `product_images.url` y `products.service.ts` le recorta la query string, lo que deja una ruta `/sign/` sin firma: 403. `product-card` no tenía manejador de `(error)`, así que se veía un hueco.
7. **Un fallo de Supabase se veía igual que un catálogo vacío**: `getFeaturedProducts()` devolvía `[]` ante error.

## What Changes

La portada se **reescribe** contra la pantalla WEB, con **siete** secciones, cada una un componente de `features/home/components/`:

1. **Hero partido 6/6** (`hero`): antecabeza con punto, titular, subtítulo en itálica, entradilla, dos CTA y tres cifras; foto 4/5 con ficha superpuesta. Los dos CTA pasan a navegar de verdad.
2. **Banda de cita** (`quote-band`): ancho completo, **sin atribución a una persona real** (D-10).
3. **«The Botanical Elements»** (`category-tabs`, se **reconstruye**, no desaparece: D-1): píldoras de filtro estáticas a la derecha del título y mosaico de dos tarjetas de 7 y 5 columnas. Las tarjetas con página pasan a ser anclas de verdad.
4. **«Latest Release»** (`featured-products`, se **recupera**: D-9): tres tarjetas con imagen cuadrada, distintivo, nombre, precio del catálogo y descripción. Distingue cargando, error y vacío; gana `OnPush`.
5. **«En el taller»** (`workshop`): cabecera, galería de cuatro marcos 7/5/5/7 y dos CTA.
6. **«El oficio como calma» / «Craft as Relaxation»** (`craft-relaxation`): rejilla 6/6 con cita, cuerpo, proceso numerado y foto 4/3.
7. **Banda de garantías** (`guarantees-band`): tres elementos dentro de una tarjeta.

Y con ello:

- Todo el texto de la portada pasa por Transloco, en los dos idiomas. Se retiran las claves muertas.
- **BREAKING**: se retiran `BrandStory` (sustituido por «El oficio como calma»), el modelo `CategoryTab` y `models/category.model.ts`, y la imagen `rc-most_rings.png`, sin ningún consumidor.
- `ProductsService.getFeaturedProducts()` **lanza** ante error en lugar de devolver `[]` (D-5); `getAvailableStock()` conserva su comportamiento.
- `ProductCard` gana el manejador `(error)` de imagen y su respaldo «Sin imagen» (D-4).
- Se añade una región viva persistente para la espera de «Latest Release» y un `<h2>` solo para lectores de pantalla en la banda de garantías.
- Tokens nuevos en `src/tailwind.css`: `--text-title-sm`, `--aspect-reel` y `--container-lead-lg`. Se retira `--tracking-eyebrow-wide` (era de otra pantalla; el frame usa 0,1em).
- Los enlaces a `/joyeria`, `/tote-bags` y `/talleres` **no se ponen todavía**: esas páginas son los changes 5, 13 y 12.
- `ScrollRevealDirective` **se conserva** sin consumidor (decisión del usuario, D-11); `app-content-card` se creó y se retiró (D-2 → D-11).

## Capabilities

### New Capabilities

- `home-page`: qué ofrece la portada —qué secciones, qué lleva a dónde, cómo se comporta cuando los datos no llegan— y su accesibilidad.

### Modified Capabilities

Ninguna. Los 7 specs publicados describen primitivos, navegación, carrito, tarjeta de producto, stock, la directiva de revelado y el servidor; ninguno habla de la portada.

## Non-goals

- **No se arregla la imagen rota de producto.** La URL mal guardada es un problema de datos, y el modelo de catálogo es el change 4. Aquí solo se añade el respaldo visual para que un fallo de carga no deje un hueco.
- No se crean las páginas de joyería, tote bags ni talleres: changes 5, 13 y 12.
- No se rediseñan `product-card` ni el carrito.
- No se toca el responsive más allá de lo que exija la estructura nueva: el pase de móvil es el change 15.
- No se añade librería de iconos. La banda de garantías y los necesita; se resuelven con SVG en línea, como el resto del proyecto.
- No se actualizan dependencias.

## Decisiones pendientes

- **Los textos.** Los del frame los generó la IA de Stitch y son relleno. Se implementan como provisionales y entran en la tabla de texto pendiente de revisión del roadmap.
- **Las fotos.** Hoy son marcadores de picsum y una URL firmada rota; los marcos de «En el taller» y la tarjeta de tote bags no tienen foto. Decisión D8, pendiente de Ester.
- **Las muestras de acabado** de «Latest Release» no se pintan: el catálogo no guarda acabados (change 4).

## Impact

- **Se reescribe**: `src/app/features/home/` entero —`home.ts/html` y los siete componentes de `components/`, con sus `consts/`—.
- **Se elimina**: `BrandStory`, `models/category.model.ts` y `rc-most_rings.png`.
- **Se toca fuera de la portada**: `products.service.ts` (`getFeaturedProducts` lanza), `product-card` (manejador de error de imagen), `src/tailwind.css` y `scripts/check-tokens.mjs` (tokens).
- **i18n**: claves nuevas para las siete secciones en `es.json` y `en.json`, con el mismo conjunto de claves, y limpieza de las muertas.
- **Tests**: de 11 casos (4 «should create») a cobertura por sección, más la suite de navegador (`layout`, `keyboard`, `contrast`, `screenshots`) que mide la portada contra la estructura real del frame.
- **Frames**: `3:2`, WEB Home (Edición Original + En el Taller), siete secciones. **No** `3:2905`, que es la propuesta descartada.
