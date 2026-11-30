# Tasks

## 0. Bloqueante: leer el frame

- [x] 0.1 **Medidas leídas, y no desde Figma.** El MCP de **Stitch** está configurado en el proyecto y devuelve el HTML entero de la pantalla con su `tailwind.config`: los valores tal cual, sin nodos que interpretar ni cuota que se agote. Fuente: proyecto `3544349756916163070`, pantalla `a825d7c06f4e4035ba82d79ec727813d`. La tabla de `design.md` está completa, sección por sección, y añade dos cosas que Figma no habría dado tan claras: que la escala de radios del diseño **está desplazada** (`rounded-full` son 12px, no una píldora) y la lista de clases que nuestras reglas prohíben, con su traducción. Abre D-4 (`rounded-card`, 16px) y D-5 (`font-light`).
- [x] 0.2 Tokens que faltaban, añadidos de una vez a `@theme`: **`--radius-card`** (16px, D-4), **`--text-title-sm`** (18px/600, el título de la banda de garantías: el diseño escribe `headline-md` y lo pisa con `text-[18px]`) y **`--aspect-reel`** (4/5, las piezas de la rejilla de proceso). La previsión de la propuesta falló en dos cosas: **no** hace falta un tamaño por encima de 48px —las cifras del hero son `headline-md`, 24px— y **no** hace falta un escalón entre 24 y 48, porque la base numérica de Tailwind ya da `p-8` = 32px y `py-16` = 64px emitiendo CSS; los tokens nombrados se reservan para el ritmo de sección. Verificación: los tres emiten CSS, comprobado compilando con un fichero de prueba dentro del proyecto (`aspect-ratio: var(--aspect-reel)`, y `text-title-sm` con su interlineado y su peso), y entran en `REQUIRED_TOKENS` de `check-tokens.mjs` para que borrarlos rompa el guard.

## 1. Primitivo de tarjeta de contenido

- [x] 1.1 Crear en `shared/components/ui/` una tarjeta de contenido con imagen, título, texto y enlace opcional (D-2). Va en `shared` y no en `features/home` porque los changes 5, 11 y 13 necesitan lo mismo. Mínima: sin variantes que nadie use todavía. Verificación: su spec cubre con enlace y sin enlace, el texto llega por entrada o proyección, y declara `OnPush`; ≥80% de cobertura. **Hecho**: `shared/components/ui/content-card/` con su contrato visual en `shared/consts/components/content-card/`. Dos variantes y solo dos, `pillar` (pilares del manifiesto: 8px, blanca, titulo 24px) y `feature` (bento de «Creaciones»: `rounded-card` 16px, `forest-mist/20`, titulo 32px), porque son los dos consumidores leidos del frame. El medio llega **proyectado** (`[cardMedia]`) y no por URL: el pilar lleva un SVG en linea y la tarjeta del bento una foto con `NgOptimizedImage` y su distintivo encima, sin contrato comun. Titulo, descripcion y etiqueta del enlace por `input()`, el resto por `<ng-content>`: cero texto propio. Verificacion observada: 16 tests en verde y **100% de cobertura** (22/22 sentencias, 2/2 ramas) con `npx ng test --include='**/content-card.spec.ts' --code-coverage`; `npm run lint`, `npm run lint:tokens` y `npm run build` en verde.
- [x] 1.2 Cubrir que **sin enlace no es enfocable ni se anuncia como enlace**, y que con enlace se activa con ratón y con teclado. Es el fallo exacto que mata este change en `category-tabs`. Verificación: ambos casos en verde, y **el test muerde**: sustituido el `<a [routerLink]>` por el `<div [routerLink]" tabindex="0">` que tenia `category-tabs`, fallan 3 de los 16 (el ancla real, el foco y la navegacion) — comprobado ejecutandolo, no deducido. Sin enlace: ni un `<a>`, cero elementos enfocables (`a[href], button, input, select, textarea, [tabindex], [contenteditable]`), ni `role="link"` ni `routerlink` de repuesto; tampoco se pinta enlace si hay ruta pero no etiqueta, que seria un enlace sin nombre accesible. Con enlace: `tagName === 'A'`, `href` = `/talleres`, enfocable con `focus()` y navega al hacer `click()`, que es lo que el navegador sintetiza al pulsar Intro sobre un ancla; un `KeyboardEvent` sintetico no sirve, al no ser de confianza no dispara la accion por defecto y pasaria igual sobre el `<div>` roto.

## 2. Hero

- [ ] 2.1 Reescribir `Hero` según la sección 1 de `3:2905`: composición asimétrica con bloque de cifras, eyebrow, titular, lead y dos CTA. Verificación: clases contra la tabla de medidas de `design.md`.
- [ ] 2.2 **Arreglar que los CTA naveguen.** Hoy `hero.ts:7` no importa `RouterLink`, así que los dos `routerLink` son inertes —no navegan ni con ratón— y «Nuestra historia» emite un `output` que nadie dispara. Verificación: un test afirma que cada CTA tiene `href` y navega; con el import quitado, falla.

## 3. Manifiesto

- [ ] 3.1 Sección «¿Qué es SUBLIME?» con las tres tarjetas de valores, reutilizando el primitivo del grupo 1. Sustituye a `BrandStory`, que hoy tiene dos contadores y **todo el texto en duro**. Verificación: clases contra la tabla y cero cadenas de interfaz en el marcado.

## 4. Nuestras Creaciones

- [ ] 4.1 Las tres líneas de producto —joyería, tote bags, talleres— con el primitivo del grupo 1. **Solo enlaza las que tienen página** (D-3): hoy ninguna de las tres la tiene, así que se presentan sin enlace y los changes 5, 12 y 13 añaden el suyo. Verificación: un test afirma que ningún enlace de la portada apunta a una ruta no declarada en `app.routes.ts`, como se hizo en el navbar.
- [ ] 4.2 Decidir y dejar escrito qué pasa con `FeaturedProducts`: `3:2905` no tiene rejilla de producto destacado. Si se retira, retirar también su consulta; si se conserva en otra sección, que sea con `OnPush` —hoy es el único componente de la portada sin él— y distinguiendo error de vacío (D-5). Verificación: la decisión está en `design.md` y el código la refleja.

## 5. Proceso y garantías

- [ ] 5.1 Rejilla de proceso tipo Instagram (sección 4). No existe nada parecido hoy. Las imágenes son marcadores hasta D8. Verificación: clases contra la tabla; las imágenes llevan texto alternativo traducido.
- [ ] 5.2 Banda de garantías (sección 5), con sus iconos como SVG en línea —no se añade librería—. Verificación: clases contra la tabla; los iconos son decorativos y van `aria-hidden`, con el significado en el texto.

## 6. Retirada y traducción

- [ ] 6.1 Borrar `components/category-tabs/`, `models/category.model.ts` y sus specs (D-1). Con ellos se van **los dos únicos `<div [routerLink]>` del repositorio**, que son enfocables, sin rol y no activables con Intro (WCAG 2.1.1). Verificación: `grep -rn "routerLink" src/app --include=*.html` no devuelve ningún caso sobre un elemento que no sea `<a>`; y las imágenes `rc-most_earrings.png` y `rc-most_rings.png` quedan huérfanas: borrarlas también.
- [ ] 6.2 Todo el texto de la portada por Transloco, en `es.json` y `en.json`. Hoy `category-tabs.html` y `brand-story.html` no usan **ni una** clave. Retirar las muertas de la portada: `hero.headline`, `hero.subheadline`, `hero.cta`, `products.*` y `about.*`. Verificación: un `grep` de cadenas de interfaz en `features/home/**` sale vacío, los dos ficheros tienen el mismo conjunto de claves, y las nuevas van a la tabla de texto pendiente de revisión del roadmap (D-6).
- [ ] 6.3 Añadir a `product-card` el manejador de `(error)` de imagen, para que un fallo de carga muestre el respaldo «Sin imagen» que ya sabe pintar en vez de dejar un hueco (D-4). **No se toca la URL**: la causa está en los datos y es el change 4. Verificación: un test simula el fallo de carga y comprueba que aparece el respaldo.

## 7. Verificación de integración

- [ ] 7.1 Recorrido con teclado de la portada entera: todo lo accionable alcanzable y **activable con Intro**, foco visible, orden coherente. Es el fallo que mata este change; hay que comprobar que no reaparece. Verificación: con la suite de navegador, lista de elementos enfocados en orden.
- [ ] 7.2 Comparación visual contra `3:2905`, sección por sección, con capturas. Verificación: tabla de desviaciones, o la constatación de que no hay.
- [ ] 7.3 Contraste de los textos nuevos sobre sus fondos, **calculado**, no estimado. Verificación: tabla de ratios.
- [ ] 7.4 Puerta final: `npm run lint`, `npm run lint:tokens`, `npm run test:coverage` (≥80% por fichero), `npm run build`, `npm run test:ssr` y la suite de navegador. Verificación: todos con código 0.
