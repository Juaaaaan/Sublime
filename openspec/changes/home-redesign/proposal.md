# Proposal

## Why

La portada implementada es el frame `3:2`, que **D1 descartó**. La definitiva es la pantalla de Stitch `09d998926bb6412db558fd5451572a06`, «**WEB** Home - Sublime Craft Art (Edición Original + En el Taller)» —el criterio es el prefijo WEB— , y la diferencia no es estética: `3:2` es editorial y canaliza todo hacia Stock a través de unas pestañas de categoría, mientras `3:2905` pone **las tres líneas de producto en portada** —joyería, tote bags y talleres— cada una con su entrada. Sublime vende joyas; la portada actual no lo dice.

Al mapear el código apareció además que **buena parte de la portada actual no funciona**, y nadie se había dado cuenta porque no rompe nada visible:

1. **Los dos botones del hero no navegan.** `hero.ts:7` no importa `RouterLink`, así que los `routerLink` de `hero.html:30,33` son atributos inertes: no llevan a ninguna parte ni con ratón. El segundo, «Nuestra historia», además emite un `output` que `home.html:4` enlaza pero que el componente nunca dispara.
2. **El enlace «Ver todas las piezas» tampoco.** Mismo fallo en `featured-products.ts:10`: `routerLink` sin importar `RouterLink`, enlace sin `href`.
3. **La portada no está traducida.** `category-tabs.html` y `brand-story.html` no usan **ni una** clave de i18n: su texto está escrito en español en el marcado. Con el sitio ya bilingüe desde el change 2, media portada se queda en español.
4. **21 de 117 claves de i18n están muertas**, entre ellas `hero.headline`, `hero.subheadline`, `products.*` y `about.*`: los textos equivalentes están en duro.
5. **La imagen de producto rota no es un despiste de datos.** La URL se guarda en `product_images.url` ya **firmada**, y `products.service.ts:59` le recorta la query string al detectar `?token`. Eso deja una ruta `/storage/v1/object/sign/…` sin firma → 403. Con token caduca; sin token no autoriza. Las dos ramas rompen, y `product-card` no tiene manejador de `(error)`, así que se ve un hueco.

## What Changes

La portada se **reescribe** según la pantalla WEB, con **siete** secciones. (Una primera versión de esta propuesta describía cinco, tomadas de «Nueva Propuesta», que no es la portada.)

- **Hero asimétrico con cifras** — sustituye al hero 50/50 actual. Los dos CTA pasan a navegar de verdad.
- **Manifiesto «¿Qué es SUBLIME?»** con tres tarjetas de valores — amplía el `brand-story` actual, que hoy tiene dos contadores y texto en duro.
- **«Nuestras Creaciones»** con las tres líneas de producto. **BREAKING**: sustituye a «The Elements» y a la rejilla de productos destacados.
- **Rejilla de proceso** tipo Instagram — sección nueva, no existe nada parecido.
- **Banda de garantías** — sección nueva.

Y con ello:

- **BREAKING**: desaparecen `CategoryTabs` (pestañas y rejilla bento) y su modelo `CategoryTab`. Con la sección se van **los dos `<div [routerLink]>`** que la revisión del change 2 señaló: enfocables, sin rol de enlace y **no activables con teclado** (WCAG 2.1.1). No hay que arreglarlos; mueren con el bloque. Son los únicos dos casos de ese patrón en todo el repositorio.
- Todo el texto de la portada pasa por Transloco, en los dos idiomas. Se retiran o se usan las claves muertas de `hero.*`, `products.*` y `about.*`.
- `FeaturedProducts` gana `OnPush`, que es el único componente de la portada que no lo declara.
- Los enlaces a `/joyeria`, `/tote-bags` y `/talleres` **no se ponen todavía**: esas páginas son los changes 5, 13 y 12. Las tarjetas de «Nuestras Creaciones» enlazan a lo que existe, y cada change añadirá el suyo, igual que se hizo con el menú.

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
- No se añade librería de iconos. La banda de garantías y las tarjetas de valores los necesitan; se resuelven con SVG en línea, como el resto del proyecto.
- No se actualizan dependencias.

## Decisiones pendientes

- **Las medidas del frame.** El MCP de Figma agotó la cuota del plan Starter antes de poder leer los nodos de `3:2905`. La estructura de secciones la tengo del `metadata` y de la captura, pero **los valores exactos —padding, tipografía, color, proporciones— faltan**, y son justo lo que ha hecho precisos los changes 1 y 2. `design.md` lleva la tabla de medidas marcada como pendiente: **no se implementa hasta completarla**.
- **Los textos.** Los del frame los generó la IA de Stitch y son relleno. Se implementan como provisionales y entran en la tabla de texto pendiente de revisión del roadmap.
- **Las fotos.** Hoy son marcadores de picsum y una URL firmada rota. Decisión D8, pendiente de Ester.

## Impact

- **Se reescribe**: `src/app/features/home/` entero — `home.ts/html` y los cuatro componentes de `components/`.
- **Se elimina**: `components/category-tabs/` y `models/category.model.ts`, con sus specs. Quedan huérfanas `public/images/home/rc-most_earrings.png` y `rc-most_rings.png`.
- **Se crea**: tres secciones nuevas y, previsiblemente, un primitivo de tarjeta de contenido — hoy no hay ninguno con imagen, título, texto y enlace; `ProductCard` está atado al modelo `Product` y a su servicio.
- **i18n**: claves nuevas para las cinco secciones en `es.json` y `en.json`, y limpieza de las muertas de la portada.
- **Tokens**: faltan previsiblemente un tamaño tipográfico por encima de 48px para las cifras del hero y un escalón de espaciado entre 24 y 48; hoy las proporciones (`aspect-4/5`, `h-125`) van en duro.
- **Tests**: la portada tiene hoy **11 casos, 4 de ellos «should create»**, y ninguna plantilla tiene test de marcado. Se rehace con la cobertura que exige la puerta.
- **Frames**: `3:2905` «Home - Sublime Craft Art (Nueva Propuesta)», secciones 1 a 5.
