# Design

## Context

Motivación en `proposal.md` → *Why*. Lo que hace falta saber:

- La portada actual implementa el frame **descartado** (`3:2`): `Hero`, `CategoryTabs`, `FeaturedProducts` y `BrandStory` (`src/app/features/home/`). Los 5 `.scss` están a 0 bytes.
- `CategoryTabs` no usa ninguna clave de i18n y lleva 5 etiquetas y 2 imágenes en duro; `BrandStory` tampoco usa ninguna.
- `ProductsService.getFeaturedProducts(3)` consulta Supabase y **devuelve `[]` en silencio** ante error (`products.service.ts:27-29`): una caída se ve igual que un catálogo vacío.
- No hay caché: cada montaje de la sección vuelve a consultar.
- `CartService` no lo inyecta la portada.
- Primitivos disponibles tras los changes 1 y 2: los 9 de `ui/` más `product-card`, `intro-page-section` y `cart-drawer`. **No hay** tarjeta de contenido genérica (imagen + título + texto + enlace), ni componente de icono, ni dependencia de iconos.
- Tokens: existe la escala completa de tipografía hasta 48px, espaciado `xs/sm/md/lg/xl` (8/16/24/48/80), `gutter`, `margin-safe`, `section-gap`, la paleta MD3 y dos sombras. **No existe** tamaño por encima de 48px, ni escalón entre 24 y 48, ni tokens de proporción —`aspect-4/5`, `h-125` y `h-100` van en duro hoy.

## ⚠️ Pendiente antes de implementar: las medidas del frame

**El MCP de Figma agotó la cuota del plan Starter.** Tengo la estructura de `3:2905` —las cinco secciones, de `get_metadata`— y una captura del frame completo, pero **no los valores**: padding, tamaños, tracking, colores y proporciones de cada nodo.

Esto no se puede suplir mirando la captura. Lo que ha hecho precisos los changes 1 y 2 es exactamente esa lectura: así se supo que el botón medía 44px y no 40, que el chip llevaba 6px de padding vertical y que el borde de campo era `#e2e8df`. Implementar «a ojo» produce un resultado que *parece* el diseño y no lo es, y además deja la revisión de `design-qa` sin nada contra lo que comparar.

**Cuando vuelva la cuota**, hay que leer con `get_design_context` los nodos de las cinco secciones y rellenar aquí una tabla por sección con: tipografía (tamaño, peso, tracking, interlineado), colores por token, padding y gaps, proporciones de imagen, y radios. Hasta entonces, las tareas de implementación **no se empiezan**.

Nodos a leer, bajo `3:2905`: hero (`3:2940` y hermanos), manifiesto, «Nuestras Creaciones» (incluida `3:3033`), rejilla de proceso y banda de garantías.

## Goals / Non-Goals

**Goals:**

- Que la portada presente las tres líneas de producto, que es lo que la tienda vende.
- Que todo lo que parece accionable lo sea, con ratón y con teclado.
- Que la portada esté traducida: hoy dos de sus cuatro secciones no tienen ni una clave.
- Que un fallo de datos o de imagen se vea como tal y no como un hueco.

**Non-Goals de diseño:**

- No se introduce librería de iconos para tres SVG.
- No se generaliza `ProductCard` para servir también de tarjeta de contenido: está atado a `Product` y a su servicio, y forzarlo mezclaría dos responsabilidades.
- No se añade caché de productos: es una decisión de datos y pertenece al change 4.

## Decisions

### D-1. `CategoryTabs` se borra, no se adapta

La sección «The Elements» no existe en `3:2905`. Con ella se van su modelo, su spec y las dos imágenes que solo ella usaba.

Y se va también el fallo de accesibilidad que la revisión del change 2 encontró: sus dos `<div [routerLink]>` son enfocables, no tienen rol de enlace y **Intro no hace nada** sobre ellos —con ratón sí navegan—, lo que incumple WCAG 2.1.1. La auditoría del repositorio confirma que **son los dos únicos casos** de ese patrón, así que borrar la sección lo cierra por completo. No hay que arreglar nada.

### D-2. Hace falta una tarjeta de contenido, y es un primitivo

«Nuestras Creaciones» son tres tarjetas con imagen, título, descripción y enlace; las de valores del manifiesto son icono, título y texto. Hoy no hay ningún primitivo para eso: `ProductCard` recibe un `Product` y habla con el servicio, `Callout` es un aviso de una sola variante sin título.

Se crea en `shared/components/ui/`, no en `features/home/`, porque las páginas de joyería, tote bags y colecciones (changes 5, 11 y 13) van a necesitar lo mismo. Hacerlo local a la portada garantizaría tres copias.

*Alternativa descartada:* estirar `ProductCard` con entradas opcionales. Acabaría con un componente que a veces habla con el catálogo y a veces no, que es la clase de ambigüedad que obliga a leer la implementación para saber qué hace.

### D-3. Los enlaces a páginas que no existen no se ponen

Igual que en el change 2: «Nuestras Creaciones» presenta las tres líneas, pero solo enlaza las que tienen página. Joyería, tote bags y talleres llegan con los changes 5, 13 y 12, y cada uno añade su enlace en una línea.

Es la alternativa a enlazar a un marcador «en preparación», que obliga a acordarse de retirarlo, o a dejar un enlace que no lleva a nada, que es peor para quien usa lector de pantalla.

### D-4. El fallo de carga de imagen se cubre aquí; la URL mal guardada, no

La imagen rota de la portada viene de una URL firmada guardada en `product_images.url`, a la que `products.service.ts:59` le recorta la query string. Eso deja una ruta `/sign/` sin firma: 403. Con el token puesto, caduca. **Las dos ramas rompen**, así que no es un dato puntual mal guardado sino el modelo de almacenamiento — y eso es el change 4.

Lo que sí entra aquí: `product-card` no tiene manejador de `(error)`, de modo que una imagen que falla deja un hueco en lugar del respaldo «Sin imagen» que el componente ya sabe pintar. Añadirlo es correcto con independencia de por qué falle la imagen.

### D-5. El estado de error deja de confundirse con el vacío

`ProductsService` devuelve `[]` ante error, así que hoy una caída de Supabase se ve como «Próximamente nuevas piezas». El spec pide distinguirlos. Se resuelve en el componente, sin tocar el servicio: el change 4 es quien debe decidir si el servicio propaga el error.

### D-6. Los textos del frame son provisionales

Los redactó la IA de Stitch, no Ester (anotado en el roadmap el 2026-11-25). Se implementan porque hace falta algo, van a los dos ficheros de idioma, y entran en la tabla de texto pendiente de revisión. Si alguno **contradice el negocio** —describe algo que la tienda no vende—, se corrige al implementarlo y se anota, en lugar de arrastrarlo por fidelidad.

## Risks / Trade-offs

- **Implementar sin las medidas del frame** → no se implementa: las tareas quedan bloqueadas hasta completar la tabla. Es el riesgo principal de este change y la razón de que esta sección esté arriba del todo.
- **Reescribir la portada entera deja fuera de servicio la página más visitada mientras dure** → la rama no se mezcla hasta que la puerta esté en verde, igual que los changes anteriores.
- **El primitivo de tarjeta de contenido se diseña con un solo consumidor a la vista** → se mantiene mínimo; si los changes 5 y 11 piden variantes, se amplía entonces y no antes.
- **Las fotos siguen siendo marcadores** (picsum y una URL rota) → la portada se verá con imágenes que no son del producto hasta que llegue D8. Es visible y conviene decirlo en la PR.

## Migration Plan

Sin datos ni API: solo presentación.

- **Verificación**: `npm run lint`, `npm run lint:tokens`, `npm run test:coverage`, `npm run build`, `npm run test:ssr`, y la suite de navegador para teclado y capturas.
- **Rollback**: revertir el merge. La portada vuelve al frame descartado.

## Open Questions

- Las medidas de los nodos, que bloquean la implementación (arriba).
- D8, las fotos reales.
