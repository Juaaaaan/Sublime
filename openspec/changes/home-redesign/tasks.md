# Tasks

## 0. Bloqueante: leer el frame

- [x] 0.1 **Medidas leídas, y no desde Figma.** El MCP de **Stitch** está configurado en el proyecto y devuelve el HTML entero de la pantalla con su `tailwind.config`: los valores tal cual, sin nodos que interpretar ni cuota que se agote. Fuente: proyecto `3544349756916163070`, pantalla `a825d7c06f4e4035ba82d79ec727813d`. La tabla de `design.md` está completa, sección por sección, y añade dos cosas que Figma no habría dado tan claras: que la escala de radios del diseño **está desplazada** (`rounded-full` son 12px, no una píldora) y la lista de clases que nuestras reglas prohíben, con su traducción. Abre D-7 (`rounded-card`, 16px) y D-8 (`font-light`).
- [x] 0.2 Tokens que faltaban, añadidos de una vez a `@theme`: **`--radius-card`** (16px, D-7), **`--text-title-sm`** (18px/600, el título de la banda de garantías: el diseño escribe `headline-md` y lo pisa con `text-[18px]`) y **`--aspect-reel`** (4/5, las piezas de la rejilla de proceso). La previsión de la propuesta falló en dos cosas: **no** hace falta un tamaño por encima de 48px —las cifras del hero son `headline-md`, 24px— y **no** hace falta un escalón entre 24 y 48, porque la base numérica de Tailwind ya da `p-8` = 32px y `py-16` = 64px emitiendo CSS; los tokens nombrados se reservan para el ritmo de sección. Verificación: los tres emiten CSS, comprobado compilando con un fichero de prueba dentro del proyecto (`aspect-ratio: var(--aspect-reel)`, y `text-title-sm` con su interlineado y su peso), y entran en `REQUIRED_TOKENS` de `check-tokens.mjs` para que borrarlos rompa el guard.

## 1. Primitivo de tarjeta de contenido

- [x] 1.1 Crear en `shared/components/ui/` una tarjeta de contenido con imagen, título, texto y enlace opcional (D-2). Va en `shared` y no en `features/home` porque los changes 5, 11 y 13 necesitan lo mismo. Mínima: sin variantes que nadie use todavía. Verificación: su spec cubre con enlace y sin enlace, el texto llega por entrada o proyección, y declara `OnPush`; ≥80% de cobertura. **Hecho**: `shared/components/ui/content-card/` con su contrato visual en `shared/consts/components/content-card/`. Dos variantes y solo dos, `pillar` (pilares del manifiesto: 8px, blanca, titulo 24px) y `feature` (bento de «Creaciones»: `rounded-card` 16px, `forest-mist/20`, titulo 32px), porque son los dos consumidores leidos del frame. El medio llega **proyectado** (`[cardMedia]`) y no por URL: el pilar lleva un SVG en linea y la tarjeta del bento una foto con `NgOptimizedImage` y su distintivo encima, sin contrato comun. Titulo, descripcion y etiqueta del enlace por `input()`, el resto por `<ng-content>`: cero texto propio. Verificacion observada: 16 tests en verde y **100% de cobertura** (22/22 sentencias, 2/2 ramas) con `npx ng test --include='**/content-card.spec.ts' --code-coverage`; `npm run lint`, `npm run lint:tokens` y `npm run build` en verde.
- [x] 1.2 Cubrir que **sin enlace no es enfocable ni se anuncia como enlace**, y que con enlace se activa con ratón y con teclado. Es el fallo exacto que mata este change en `category-tabs`. Verificación: ambos casos en verde, y **el test muerde**: sustituido el `<a [routerLink]>` por el `<div [routerLink]" tabindex="0">` que tenia `category-tabs`, fallan 3 de los 16 (el ancla real, el foco y la navegacion) — comprobado ejecutandolo, no deducido. Sin enlace: ni un `<a>`, cero elementos enfocables (`a[href], button, input, select, textarea, [tabindex], [contenteditable]`), ni `role="link"` ni `routerlink` de repuesto; tampoco se pinta enlace si hay ruta pero no etiqueta, que seria un enlace sin nombre accesible. Con enlace: `tagName === 'A'`, `href` = `/talleres`, enfocable con `focus()` y navega al hacer `click()`, que es lo que el navegador sintetiza al pulsar Intro sobre un ancla; un `KeyboardEvent` sintetico no sirve, al no ser de confianza no dispara la accion por defecto y pasaria igual sobre el `<div>` roto.

## ⚠️ Revisión del frame (2026-11-30)

Los grupos 2, 3 y 4 se implementaron contra la pantalla **«Nueva Propuesta»**, que **no es la
portada**. La buena lleva **WEB** en el título: `09d998926bb6412db558fd5451572a06`, «WEB Home -
Sublime Craft Art (Edición Original + En el Taller)». La tabla de medidas de `design.md` está
reescrita desde ella y D-1, D-9 y D-10 corregidas o añadidas.

**Ya aplicado:** `FeaturedProducts` y `ProductsService.getFeaturedProducts()` revertidos de
vuelta — el frame WEB sí tiene «Latest Release».

**Se salva** (no depende del frame): el primitivo `app-content-card`, el arreglo de que los CTA
del hero naveguen, los tokens, la infraestructura de i18n, el centinela de SSR y el alt
corregido.

**Se rehace:** los grupos 2, 3 y 4, abajo, renumerados contra las siete secciones del frame WEB.

## 2. Hero partido 6/6

- [x] 2.1 **Rehacer** `Hero` según la sección 1 del frame WEB. Lo implementado era el hero de «Nueva Propuesta»: 7/5 con mosaico, tarjeta de tote solapada y sello. El frame WEB es **6/6**: columna de texto con antecabeza de punto, titular, **subtítulo en itálica de 24px**, entradilla, dos CTA y tres cifras en rejilla; y columna de imagen **`aspect-reel` (4/5)** con una **ficha superpuesta** abajo. **Hecho**: `hero.html` reescrito; fuera el mosaico, la tarjeta girada, el solape de -96px y el sello de 96×96, y con ellos los tests que los medían, que se quedaron sin sujeto. Verificación observada: 23 tests en verde y **100% de cobertura** de `hero.ts` y `hero.const.ts`. Las medidas se leen del navegador (`getComputedStyle` y `getBoundingClientRect`), no de la cadena de clases: 1200px de ancho, 32px de margen seguro, antecabeza de 12px con punto de 8×8, h1 de 48px/700, subtítulo de 24px itálica 300, entradilla de 18px/300 a 576px, CTA de 32/14px con radio de 4px, rejilla de cifras de 3 columnas con gap de 16px y foto en 4/5 con la ficha a 24px de los tres lados. **El 6/6 se mide en un iframe de 1280px**, porque Karma corre a 756px y las clases `lg:` no llegaban a aplicarse: ahí se comprueban las 12 pistas, el gap de 48px, el pie de 96px y que las dos columnas midan lo mismo. Muerde: con 7/5 falla el caso de escritorio, sin `aspect-reel` falla el de la foto, y con «No. 41» en la ficha falla el del número inventado.
- [x] 2.2 **Arreglar que los CTA naveguen.** `hero.ts` no importaba `RouterLink`, así que los dos `routerLink` eran inertes. **Hecho y se mantiene**: no depende del frame. Verificación observada: quitando el import caen 6 aserciones (`Expected null to be '/colecciones'`, y el foco se queda en `<body>` porque un ancla sin `href` no es enfocable).
- [x] 2.3 El subtítulo del hero va en `text-sage-leaf` en el frame: **2,77:1, incumple la SC 1.4.3**. Pasarlo a `text-secondary` (6,1:1), que conserva el verde. Lo mismo con el borde fingido del CTA secundario, `shadow-[0_0_0_1px_#2c3528]`: es una sombra haciendo de borde, con el hex escrito a mano. Verificación: un test afirma que no hay `sage-leaf` como color de texto ni sombras con valores literales. **Hecho**: subtítulo en `text-secondary` y CTA secundario con `border border-deep-moss`. Los dos casos **miden el resultado y calculan el ratio con la fórmula de la SC 1.4.3**, en vez de comparar nombres de clase: el subtítulo da 6,1:1 sobre el lienzo (`sage-leaf` daba 2,77:1) y el borde del CTA 10,6:1, por encima del 3:1 de la SC 1.4.11. Un tercer caso prohíbe `text-sage-leaf`, las sombras pesadas y **cualquier valor entre corchetes** (`/[a-z]-\[/`). Muerde: con el subtítulo en `sage-leaf` fallan 2, y con `shadow-[0_0_0_1px_#2c3528]` en lugar del borde fallan otros 2.

## 3. Banda de cita y «Craft as Relaxation»

- [ ] 3.1 Banda de cita (sección 2): ancho completo, filete arriba y abajo, texto en itálica. **Sin atribución a una persona real** (D-10): el frame cita a Virginia Woolf sin nada que lo respalde. Verificación: un test afirma que no aparece «Woolf» ni ninguna atribución con guion largo.
- [ ] 3.2 «Craft as Relaxation» (sección 6) **sustituye al manifiesto** que el grupo 3 construyó para el otro frame: no hay tres tarjetas de valores, sino rejilla 6/6 con antecabeza, h2 de 48px, cita, cuerpo y una **lista de proceso numerada 01/02**, más imagen `aspect-[4/3]`. Decidir si `Manifesto` se reescribe o se renombra. Verificación: clases contra la tabla «6.» y cero cadenas de interfaz en el marcado.

## 4. «The Botanical Elements» y «Latest Release»

- [ ] 4.1 **Reconstruir `CategoryTabs`**, no borrarla (D-1 corregida): píldoras de filtro más **dos tarjetas mosaico de 7 y 5 columnas**, `aspect-[16/10]`, con el texto sobre un degradado. **Arreglar de verdad** sus dos `<div [routerLink]>`, que son enfocables, sin rol de enlace y **no se activan con Intro** (WCAG 2.1.1): pasan a ser anclas. Ya no mueren con el bloque. Verificación: un test pulsa Intro sobre cada uno y comprueba que navega.
- [ ] 4.2 **Arreglar `FeaturedProducts`**, ya recuperado (D-9 corregida), según «Latest Release»: tres tarjetas con imagen cuadrada, distintivo, nombre, **precio**, descripción en itálica y muestras de acabado. Añadir `OnPush` —es el único componente de la portada sin él— y **distinguir error de vacío** (D-5). El **precio sale del catálogo, nunca del marcado**. Verificación: tests para los tres estados (con datos, vacío, error) y `OnPush` afirmado.
- [ ] 4.3 **Retirar o justificar `Creations`**, que el grupo 4 construyó para el otro frame: el bento de tres líneas no existe en la portada WEB. Si se borra, comprobar antes qué imágenes quedan huérfanas de verdad. Verificación: la decisión escrita y el código acorde.

## 5. «En el taller» y banda de garantías

- [ ] 5.1 «En el taller» (sección 5): cabecera con antecabeza, h2 de 48px y entradilla en itálica, enlace a Instagram, y **galería de cuatro marcos** 7/5/5/7 con proporciones distintas (`16/10`, `4/3`, cuadrado, `16/10`), más dos CTA al pie. Las imágenes son marcadores hasta D8. Verificación: clases contra la tabla; texto alternativo traducido y que describa la imagen de verdad.
- [ ] 5.2 Banda de garantías (sección 7): tres elementos **dentro de una tarjeta** `bg-surface-container-low` con 32/48px de padding, cada uno con caja de icono de 48×48 a la izquierda, título de **18px (`text-title-sm`)** y texto de **14px**. Iconos SVG en línea, decorativos, `aria-hidden`. Verificación: clases contra la tabla.

## 6. Limpieza y traducción

- [ ] 6.1 **Ya no se borra `CategoryTabs`** (D-1 corregida): se reconstruye en la 4.1. Revisar qué queda realmente sin consumidor tras los grupos 2 a 5 —`ScrollRevealDirective`, `MAGIC_NUMBERS.THREE`, el primitivo `app-content-card` si ninguna sección WEB lo usa— y retirarlo o dejar escrito por qué se queda. **No borrar `rc-most_earrings.png` ni `rc-most_rings.png` sin comprobar quién las usa**: un `ngSrc` que apunta a un fichero inexistente no rompe el build.
- [ ] 6.2 Todo el texto de la portada por Transloco, en `es.json` y `en.json` con el mismo conjunto de claves. Retirar las muertas. Verificación: un `grep` de cadenas de interfaz en `features/home/**` sale vacío, y las nuevas van a la tabla de texto pendiente de revisión del roadmap (D-6).
- [ ] 6.3 Añadir a `product-card` el manejador de `(error)` de imagen, para que un fallo de carga muestre el respaldo «Sin imagen» en vez de dejar un hueco (D-4). **No se toca la URL**: la causa está en los datos y es el change 4. Ahora vuelve a importar en la portada, porque «Latest Release» muestra fotos de catálogo. Verificación: un test simula el fallo y comprueba el respaldo.

## 7. Verificación de integración

- [ ] 7.1 Recorrido con teclado de la portada entera: todo lo accionable alcanzable y **activable con Intro**, foco visible, orden coherente. Es el fallo que mata este change; hay que comprobar que no reaparece. Verificación: con la suite de navegador, lista de elementos enfocados en orden.
- [ ] 7.2 Comparación visual contra la pantalla WEB (`09d998926bb6412db558fd5451572a06`), las siete secciones, con capturas. Verificación: tabla de desviaciones, o la constatación de que no hay.
- [ ] 7.3 Contraste de los textos nuevos sobre sus fondos, **calculado**, no estimado. Verificación: tabla de ratios.
- [ ] 7.4 Puerta final: `npm run lint`, `npm run lint:tokens`, `npm run test:coverage` (≥80% por fichero), `npm run build`, `npm run test:ssr` y la suite de navegador. Verificación: todos con código 0.
