# Design

## Context

Motivación en `proposal.md` → *Why*. Lo que hace falta saber:

- La portada de partida implementaba el frame **descartado** (`3:2905`, «Nueva Propuesta»; el bueno es `3:2`, la pantalla WEB): `Hero`, `CategoryTabs`, `FeaturedProducts` y `BrandStory` (`src/app/features/home/`). Los 5 `.scss` están a 0 bytes.
- `CategoryTabs` no usa ninguna clave de i18n y lleva 5 etiquetas y 2 imágenes en duro; `BrandStory` tampoco usa ninguna.
- `ProductsService.getFeaturedProducts(3)` consulta Supabase y **devuelve `[]` en silencio** ante error (`products.service.ts:27-29`): una caída se ve igual que un catálogo vacío.
- No hay caché: cada montaje de la sección vuelve a consultar.
- `CartService` no lo inyecta la portada.
- Primitivos disponibles tras los changes 1 y 2: los 9 de `ui/` más `product-card`, `intro-page-section` y `cart-drawer`. **No hay** tarjeta de contenido genérica (imagen + título + texto + enlace), ni componente de icono, ni dependencia de iconos.
- Tokens: existe la escala completa de tipografía hasta 48px, espaciado `xs/sm/md/lg/xl` (8/16/24/48/80), `gutter`, `margin-safe`, `section-gap`, la paleta MD3 y dos sombras. **No existe** tamaño por encima de 48px, ni escalón entre 24 y 48, ni tokens de proporción —`aspect-4/5`, `h-125` y `h-100` van en duro hoy.

## Las medidas del frame

**Fuente: la pantalla WEB, y esta vez comprobada.** Proyecto de Stitch `3544349756916163070`,
pantalla **`09d998926bb6412db558fd5451572a06`**, «**WEB** Home - Sublime Craft Art (Edición
Original + En el Taller)», 2560×9528. Se lee con `download_file` sobre
`projects/<id>/files/7538306469847581573` y devuelve el HTML entero con su `tailwind.config`.

> **Esta tabla sustituye a una anterior que estaba mal.** La primera versión se midió sobre la
> pantalla «Nueva Propuesta» (`a825d7c06f4e4035ba82d79ec727813d`), porque al no tener cuota de
> Figma **supuse** que era la que D1 llamaba `3:2905` —era la más reciente y tenía cinco
> secciones— y lo escribí aquí como hecho. No lo era. El criterio real es el prefijo **WEB** en
> el título de la pantalla. Los grupos 2, 3 y 4 se implementaron contra el frame equivocado.

### Escala del diseño, y dónde no coincide con la nuestra

| Clase en el diseño | Valor real allí | Nuestro token |
| --- | --- | --- |
| `headline-xl` | 48px / 700 / `-0.03em` / lh 1.1 | `text-h1` (lh 1.08, tracking `-0.025em`) |
| `headline-lg` | 32px / 600 / `-0.02em` | `text-h2` ✅ |
| `headline-md` | 24px / 600 / lh 1.3 | `text-h3` (lh 1.4) |
| `body-lg` / `body-md` | 18px / 16px, lh 1.6 | `text-body-lg` / `text-body-md` ✅ |
| `label-md` | 14px / **700** / `0.05em` | `text-label-md` + `tracking-label-md`, peso 600 |
| `label-sm` | 12px / **800** / `0.1em` | `text-label-sm` + `tracking-eyebrow` |

**El radio vuelve a engañar**, igual que en la otra pantalla: `rounded-lg` son **4px**,
`rounded-xl` **8px** y `rounded-full` **12px — no es una píldora**. Aquí no aparece
`rounded-2xl`, así que **`rounded-card` (16px) se queda sin uso en esta portada**.

Espaciado: `gutter` 24px, `margin-safe` 32px, `container-max` 1200px, `section-gap` 80px,
`unit` 4px. **Ojo**: esta portada usa `px-margin-safe` (32px) en las secciones, no `px-gutter`
(24px) como la otra.

### 1. Hero partido 6/6

| Qué | Valor |
| --- | --- |
| Sección | `max-w-content`, `px-margin-safe`, 32px arriba y **64px abajo** (96px en `lg`) |
| Rejilla | 12 columnas, **6 y 6**, gap 32px (48px en `lg`), centrada verticalmente |
| Columna de texto | bloques separados **24px** |
| Antecabeza | punto de **8px** `bg-sage-leaf` + `label-sm` mayúsculas, tracking ancho, **peso 800** |
| Titular | `headline-xl` 48px/700, `leading-[1.08]`. **Titular y subtítulo van agrupados con 12px entre ellos** (`space-y-3`); los demás bloques de la columna, a 24px (`space-y-6`) |
| Subtítulo | `headline-md` **24px itálica peso 300** — el frame lo pone en `text-sage-leaf`, **2,77:1, no cumple AA**: hay que cambiarlo |
| Entradilla | `body-lg` 18px, `text-on-surface-variant`, ancho **448px** con `max-w-lead` (el frame escribe `max-w-lg`, que aquí compila a 48px) |
| CTA | **32px arriba de la entradilla** (24px de la columna + 8px de relleno propio `pt-2`; esta fila decía «8px» y omitía los 24: los CTA salieron pegados), gap 16px; los dos `px-8 py-3.5` (**32/14px**), radio 4px, `label-md` mayúsculas. Primario `bg-deep-moss`; secundario transparente con **borde fingido con `shadow-[0_0_0_1px_#2c3528]`** |
| Cifras | **48px arriba de los CTA** (24px de la columna + 24px de relleno propio `pt-6`; decía 24), **3 columnas** gap 16px; valor `headline-md` 24px bold, etiqueta `label-sm` 4px debajo |
| Columna de imagen | radio 8px, **`aspect-4/5`** (= `aspect-reel`), sombra difusa, zoom al pasar por encima |
| Ficha superpuesta | `bottom/left/right-6` (24px), `bg-surface-container-lowest/90` con desenfoque, `p-4` (16px), radio 4px; `label-sm` + `body-md` semibold itálica |

### 2. Banda de cita

| Qué | Valor |
| --- | --- |
| Banda | ancho completo, **32px** de padding vertical y 24px de margen, `bg-surface-container-low/70`, filete arriba y abajo `border-forest-mist/50` |
| Contenido | centrado, `max-w-content px-margin-safe`, gap 12px; punto de 8px oculto en móvil |
| Cita | **16px móvil / 18px desktop** itálica peso 300 (la clase dice `headline-md` y la pisa) |
| Atribución | 14px, `text-secondary`, peso 500, **sin** itálica |

⚠️ **La cita se atribuye a Virginia Woolf y no hay nada que lo respalde.** Ver D-10.

### 3. «The Botanical Elements»

| Qué | Valor |
| --- | --- |
| Sección | `max-w-content px-margin-safe`, **64px** de padding vertical |
| Cabecera | 32px abajo; antecabeza `label-sm` peso 700; h2 **`headline-lg` 32px**, 4px debajo |
| Píldoras de filtro | `px-4 py-1.5` (16/6px), radio **12px**, `label-sm` mayúsculas. Activa `bg-deep-moss` sobre blanco; el resto `bg-surface-container-low` |
| Mosaico | 12 columnas, gap **24px**: tarjeta 1 **7 col**, tarjeta 2 **5 col** |
| Tarjetas | radio 8px, **`aspect-16/10`**, sombra suave, zoom al pasar |
| Velo | degradado `from-deep-moss/75` hacia arriba; contenido abajo con `p-8` (32px) |
| Dentro | antecabeza `label-sm` en `primary-fixed-dim`; h3 `headline-lg` **32px** peso 500 en blanco; texto `body-md`; enlace 16px abajo, `label-md` mayúsculas |

### 4. «Latest Release»

| Qué | Valor |
| --- | --- |
| Sección | `max-w-content px-margin-safe`, 64px de padding vertical |
| Cabecera | 32px abajo; h2 `headline-lg` 32px; enlace «ver todas» `label-md` mayúsculas |
| Rejilla | **3 columnas**, gap 32px |
| Tarjeta | radio 8px, fondo blanco, sombra solo al pasar por encima |
| Imagen | **`aspect-square`**, radio 8px, fondo `surface-container-low` |
| Distintivo | `top-3 left-3`, `px-3 py-1` (12/4px), radio 12px, `bg-surface-container-lowest/90`, `label-sm` |
| Cuerpo | 16px arriba, líneas separadas 4px: h3 `headline-md` 24px peso 500 y **precio `body-lg` 18px bold** alineados por la base |
| Descripción | `body-md` **itálica** |
| Acabados | 8px arriba, muestras de color de **12px** redondas + `label-sm` |

### 5. «En el taller»

| Qué | Valor |
| --- | --- |
| Sección | `max-w-content px-margin-safe`, 64px (96px en `lg`) |
| Cabecera | 48px abajo; antecabeza `label-sm` peso 700 en `sage-leaf`; h2 **`headline-xl` 48px**; entradilla `body-lg` **itálica**, otra vez en `sage-leaf` (**no cumple AA**) |
| Enlace de Instagram | `label-md` mayúsculas, tracking ancho, con icono |
| Galería | 12 columnas, gap 24px, **cuatro marcos**: 7 col `16/10`, 5 col `4/3`, 5 col **cuadrado**, 7 col `16/10` |
| Marcos | `bg-surface-container-low`, radio 8px, sombra al pasar |
| CTA | 48px arriba, centrados, gap 16px; `px-8 py-3.5`, radio 4px. El segundo finge el borde con `shadow-[0_0_0_1px_#8C9C82]` |

### 6. «Craft as Relaxation»

| Qué | Valor |
| --- | --- |
| Sección | `max-w-content px-margin-safe`, 64px de padding vertical |
| Rejilla | **6 y 6**, gap 48px, centrada; bloques separados 24px |
| Antecabeza | `label-sm` peso 700, `text-secondary` |
| h2 | **`headline-xl` 48px**, 4px debajo de la antecabeza |
| Cita | `headline-md` 24px itálica peso 300, en `sage-leaf` (**no cumple AA**) |
| Cuerpo | `body-lg`, interlineado holgado |
| Proceso | lista separada **16px**: número `label-md` bold + título **16px peso 600** + texto **14px** |
| Enlace | `label-md` mayúsculas |
| Imagen | radio 8px, **`aspect-4/3`**, sombra difusa |

### 7. Banda de garantías

| Qué | Valor |
| --- | --- |
| Sección | `max-w-content px-margin-safe`, **48px arriba y 80px abajo** |
| Tarjeta | **la banda va dentro de una tarjeta** `bg-surface-container-low`, radio 8px, `p-8` (32px) y `p-12` (48px) en `lg` |
| Rejilla | 3 columnas, gap 32px |
| Elemento | fila con gap 16px; caja de icono **48×48**, radio 4px, fondo blanco |
| Título | **18px peso 600** → `text-title-sm` |
| Texto | **14px** → `text-body-sm`, 4px debajo |

### Estructura y espaciado reales del frame (autoridad; sustituye a los resúmenes de arriba si discrepan)

**Por qué existe esta sección.** Las tablas de arriba resumían cada bloque y perdían tres cosas que
el HTML del frame sí tiene: el `space-y-*` del contenedor padre (que da margen a *cada hijo*), el
relleno propio de algunos hijos (`pt-2`, `pt-6`) y **la dirección de las filas** (qué va al lado de
qué). Costó un CTA pegado a la entradilla y dos huecos intercambiados en contacto, con la puerta en
verde. Lo que sigue está leído del HTML de la pantalla `09d998926bb6412db558fd5451572a06`, hijo por
hijo. **Si una fila de arriba contradice esta sección, manda esta.**

**Puntos de ruptura.** El frame no usa solo `lg:` (1024px): la cabecera y el mosaico de
«Botanical Elements», la rejilla de «Latest Release» y los filtros pasan a fila en **`md:` (768px)**;
el hero, la galería del taller, «Craft as Relaxation» y la tarjeta de garantías en `lg:`. Un
mosaico que solo cambia en `lg:` se ve apilado entre 768 y 1023px, donde el frame ya está en rejilla.

**Antecabezas (todas).** `label-sm uppercase` con **`tracking-widest`**, que en el Tailwind del frame
son **0.1em (1,2px a 12px)**, no 0.25em. Es el valor de `tracking-eyebrow`. El token
`tracking-eyebrow-wide` (0.25em) salió de otra pantalla y **se eliminó de `tailwind.css`** (2026-12-01). Pesos: la del hero
`font-extrabold` (800), el resto `font-bold` (700).

| Sección | Estructura real |
| --- | --- |
| **3 · Botanical Elements** | Sección `py-16`. **Cabecera: `flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8`**: a la izquierda título (antecabeza + h2 con `mt-1`) y **a la derecha, en la misma fila, las píldoras** (`flex flex-wrap gap-2`) alineadas por abajo. Bajo `md:` van apiladas con **16px** entre título y píldoras. 32px hasta el mosaico. Mosaico `grid-cols-1 md:grid-cols-12 gap-6`, tarjetas `md:col-span-7` y `md:col-span-5`. Texto de la tarjeta en un bloque `p-8` con antecabeza → h3 (`mt-1`) → descripción (`mt-1`) → enlace (`mt-4`). |
| **4 · Latest Release** | Sección `py-16`. Cabecera **siempre en fila** (`flex items-center justify-between mb-8`): título a la izquierda, enlace «ver todas» a la derecha. Rejilla `grid-cols-1 md:grid-cols-3 gap-8`. **La tarjeta no tiene relleno propio** (`flex flex-col`, sin `p-*`): la imagen (`aspect-square`) ocupa **todo el ancho de la columna** y el texto va debajo alineado con sus bordes. Cuerpo `pt-4 flex flex-col space-y-1` (16px arriba, **4px** entre bloques): fila nombre + precio (`flex items-baseline justify-between`), descripción en itálica, y las muestras de acabado con `pt-2`. |
| **5 · En el taller** | Sección `py-16 lg:py-24`. **Cabecera `flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12`**; el bloque izquierdo es **`space-y-2`: 8px** entre antecabeza, h2 y entradilla (no 24). Entradilla `body-lg` itálica con **`max-w-xl` = 576px** (en el Tailwind del frame; aquí `max-w-xl` compilaría a 80px, hace falta un token propio: `--container-lead-lg`, 36rem, clase `max-w-lead-lg`). Galería `grid-cols-1 gap-6 lg:grid-cols-12`; CTA `mt-12 flex flex-col sm:flex-row items-center justify-center gap-4`. |
| **6 · Craft as Relaxation** | Sección `py-16`; rejilla `lg:grid-cols-12 gap-12 items-center`. Columna de texto `flex flex-col space-y-6` (24px entre hijos): **[antecabeza + h2 (`mt-1`) + cita (`mt-1`)]**, cuerpo, **lista de proceso `space-y-4 pt-2`** y **enlace `pt-2`**. Huecos reales: cabecera→cuerpo 24, **cuerpo→proceso 32** (24+8), **proceso→enlace 32** (24+8). Cada paso `flex items-start gap-4`: número `pt-0.5`, título 16px/600, texto 14px. |
| **7 · Garantías** | Sección `pt-12 pb-20`; tarjeta `rounded-xl p-8 lg:p-12`; rejilla `md:grid-cols-3 gap-8`; cada elemento `flex items-start gap-4`: caja de icono 48×48 y bloque con título 18px/600 y texto 14px con `mt-1`. |

### Lo que el diseño pide y nuestras reglas prohíben

| En el diseño | Por qué no vale | Traducción |
| --- | --- | --- |
| `shadow-sm`, `shadow-md` y tres sombras con valores literales | sombras pesadas y valores fuera de token | `shadow-raised` donde el frame pone `shadow-sm`; `shadow-ambient` en las difusas |
| **`shadow-[0_0_0_1px_#2c3528]` y `shadow-[0_0_0_1px_#8C9C82]`** | un borde fingido con una sombra, y además **con el hex escrito a mano** | `border border-deep-moss`. El de `sage-leaf` **no puede quedarse**: 2,77:1 como límite de control, por debajo del 3:1 de la SC 1.4.11 |
| **`text-sage-leaf` como texto** en tres sitios (subtítulo del hero, entradilla de «En el taller», cita de la filosofía) | **2,77:1 sobre marfil: incumple la SC 1.4.3** | `text-secondary` (#54634c, 6,1:1), que conserva el verde |
| `bg-[#E5D3B3]`, `bg-[#D1D5DB]`, `bg-[#C2825E]` en las muestras de acabado | hex en línea, y no están en la paleta | tokens propios de acabado, o se resuelve con el dato del producto |
| Proporciones escritas con corchetes al copiarlas del frame | **no hacen falta**: Tailwind v4 emite `aspect-4/3`, `aspect-16/10` y `aspect-4/5` sin corchetes, comprobado compilando. Con corchetes chocan con la regla que los prohíbe | la forma con barra, o `aspect-reel` para 4/5 |
| `text-base`, `text-sm`, `text-lg` pisando la clase de escala | tamaños fuera de la escala | `text-body-md`, `text-body-sm`, `text-title-sm` |
| `rounded-full` (12px) | no es una píldora pese al nombre | `rounded-chip` |
| Avatar de persona en la cabecera | no hay sesión de usuario | no se implementa |
| `class="... title='Oro'"` en las muestras | un atributo `title` escrito **dentro** del `class`: error del generador | se ignora; la información va en `aria-label`, que el frame ya pone |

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

### D-1. `CategoryTabs` **no** se borra: el frame WEB sí tiene esa sección

**Esta decisión decía lo contrario y estaba mal.** Se escribió sobre «Nueva Propuesta», que no
tiene «The Elements». La portada WEB **sí la tiene**: «The Botanical Elements», con píldoras de
filtro y dos tarjetas mosaico de 7 y 5 columnas.

Consecuencia que importa: el fallo de accesibilidad de esa sección —sus dos `<div [routerLink]>`,
enfocables, sin rol de enlace y **no activables con Intro** (WCAG 2.1.1)— **ya no muere con el
bloque. Hay que arreglarlo**, convirtiéndolos en anclas de verdad. Es el único cambio de esta
revisión que vuelve más trabajo, no menos, y es también el único que arregla un fallo real en
lugar de esconderlo.

La sección se reconstruye con la maquetación del frame. **El modelo `CategoryTab` no se conservó**: sus datos pasaron a `consts/botanical-elements.const.ts` y `models/category.model.ts` está borrado.

### D-2. ~~Hace falta una tarjeta de contenido, y es un primitivo~~ — SUSTITUIDA por D-11

> **Sustituida.** `app-content-card` se creó con esta decisión y se **retiró** al rehacer la portada contra el frame WEB, porque ninguna sección lo usa (D-11). Se deja el razonamiento original por si un change posterior lo necesita de verdad.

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

### D-7. ~~El radio de 16px entra como token propio, `rounded-card`~~ — SUSTITUIDA: el token se borró

> **Sustituida.** La portada WEB no usa `rounded-2xl` en ningún sitio, así que `--radius-card` quedó sin un solo consumidor y se **eliminó** de `tailwind.css` y de `REQUIRED_TOKENS` (2026-12-01). Si una página futura necesita 16px, se vuelve a añadir con su consumidor delante.

Las tarjetas editoriales del hero y del bento llevan 16px. Nuestra escala llega a 12px
(`rounded-chip`, y `--radius-xl` que vale lo mismo), así que falta un peldaño.

Se añade `--radius-card: 1rem` a `src/tailwind.css` en vez de aproximarlo con `rounded-lg`
(8px). Ocho y dieciséis se distinguen a simple vista en una tarjeta de 320px de alto, y es
justamente el tipo de redondeo a la baja que convierte un diseño en «parecido al diseño».

*Alternativa descartada:* `rounded-[16px]`. El valor arbitrario esquiva `lint:tokens` y
reaparecería en las páginas de joyería y tote bags, que usan las mismas tarjetas.

### D-8. El peso 300 de las entradillas se pone con `font-light`, sin token nuevo

El hero y la tarjeta de talleres piden `body-lg` en peso 300. No hace falta token: `font-light`
emite CSS de Tailwind, pasa `lint:tokens`, y el sistema ya admite que una clase `font-*`
explícita pise el peso del token tipográfico.

Un `--text-body-lg-light` sería un segundo nombre para el mismo tamaño distinguido solo por el
peso, y la escala tipográfica se duplicaría en cuanto apareciera la siguiente variante.

### D-9. `FeaturedProducts` **se recupera**: el frame WEB tiene «Latest Release»

**Esta decisión también estaba del revés.** Se retiró la rejilla de destacados porque «Nueva
Propuesta» no la tiene. La portada WEB **sí**: «Latest Release», tres tarjetas con imagen
cuadrada, distintivo, nombre, **precio**, descripción en itálica y muestras de acabado.

Se revierte la retirada, y con ella `ProductsService.getFeaturedProducts()` y
`normalizeProduct()`. Lo que **no** se revierte son los dos defectos que la retirada tapaba y
que ahora sí hay que arreglar:

- el componente es el único de la portada **sin `OnPush`**;
- **confunde error con vacío** (D-5): un fallo de carga se ve igual que «no hay piezas».

Y vuelven con ella los dos escenarios del spec delta que di por huérfanos: la portada vuelve a
depender de datos, así que *Products cannot be loaded* y *Loading is visible* recuperan su
sujeto y **se quedan aquí**, no se mueven a stock.

Los **precios del frame** (48,00 €, 42,00 €, 54,00 €) y los nombres de pieza son relleno: el
precio sale del catálogo, nunca del marcado.


### D-10. La cita atribuida a Virginia Woolf no se publica

El frame abre con una banda que dice: «La imaginación necesita la tranquilidad de las manos que
trabajan despacio para poder florecer.» — **Virginia Woolf**.

No hay nada que respalde esa atribución. El texto de este frame lo generó una IA, y una cita
inventada **puesta en boca de una autora real** no es relleno como el resto: es una falsedad
verificable, publicada bajo el nombre de alguien que no puede desmentirla, en la portada de un
negocio real.

La banda se implementa —es un elemento de maquetación legítimo—, pero **sin atribución a una
persona real**. O lleva una frase de la propia tienda, o se queda vacía de cita hasta que Ester
aporte una que sí quiera firmar. Si aparece una cita ajena de verdad, hay que comprobarla y
citar la obra.

Es la misma regla que ya aplicamos a la cita firmada «Notas desde mi banco de trabajo» del otro
frame, y por la misma razón.

### D-11. `app-content-card` se retira; `ScrollRevealDirective` se queda, sin consumidor

**`app-content-card`.** Sus dos variantes (`pillar`, para el manifiesto, y `feature`, para el
bento) quedaron sin uso al rehacer la portada contra el frame WEB: la tarjeta del manifiesto
murió en el grupo 3 y la del bento en la 4.3. Un `grep` en `src`, `e2e`, `public`, `scripts` y
`docs` no encuentra ningún consumidor fuera de su propio spec. D-2 lo justificaba por los
changes 5, 11 y 13, pero esos changes se medirán contra pantallas WEB que nadie ha leído
todavía: esa necesidad es una suposición, y un primitivo con cero consumidores es código que
mantener y probar sin que nada lo ejerza. **Se retira** (primitivo, constantes, plantilla y
spec). Si un change lo necesita de verdad, se recupera de git: el último commit que lo contiene
es `6dacc12` (`git show 6dacc12:src/app/shared/components/ui/content-card/content-card.ts`) y
se vuelve a medir contra la pantalla que lo pida.

**`ScrollRevealDirective`.** También quedó sin consumidor (ninguna plantilla de `src/app` la
usa), pero **no se retira aquí**: su capacidad, `openspec/specs/scroll-reveal-directive/`, está
**publicada**, y retirar la directiva obliga a decidir qué pasa con esa spec (una delta
`REMOVED` en este change, o conservarla para un uso futuro). No es evidente y no es una
decisión de limpieza: la toma quien lleva el producto. Mientras tanto la directiva sigue ahí,
con su spec y sus tests, y es inerte.

**Decidido el 2026-12-01 por el usuario: se conserva.** Razón: mantenerla cuesta casi nada y las
páginas siguientes (joyería, tote bags, talleres) pueden querer el efecto; retirarla exigiría un
delta `REMOVED` sobre una spec publicada. **Se revisa en el change 16** (accesibilidad y
`prefers-reduced-motion`), que es el sitio natural: es la directiva que dejaba contenido a
opacidad 0 y vaciaba las capturas de página completa, y ahí se decide si merece seguir. No
proponerla para borrado en limpiezas intermedias.

**`MAGIC_NUMBERS.THREE`** sigue vivo (`featured-products.ts`, `products.service.ts`).
**`rc-most_rings.png`** se borra: tras comprobar el repositorio entero, solo aparecía como
cadena en el fixture de `featured-products.spec.ts` —cambiado a `rc-most_earrings.png`, que
existe—. Sin esto, un `<img>` a un fichero inexistente habría dejado ese test dependiendo de un
404 asíncrono.

## Risks / Trade-offs

- ~~**Implementar sin las medidas del frame**~~ → **resuelto**: las medidas están arriba, leídas del HTML de Stitch. Lo que queda de ese riesgo es copiar el diseño *literalmente*, con sus sombras pesadas y sus opacidades que incumplen contraste; la tabla de traducciones existe para eso.
- **Reescribir la portada entera deja fuera de servicio la página más visitada mientras dure** → la rama no se mezcla hasta que la puerta esté en verde, igual que los changes anteriores.
- **El primitivo de tarjeta de contenido se diseña con un solo consumidor a la vista** → se mantiene mínimo; si los changes 5 y 11 piden variantes, se amplía entonces y no antes.
- **Las fotos siguen siendo marcadores** (picsum y una URL rota) → la portada se verá con imágenes que no son del producto hasta que llegue D8. Es visible y conviene decirlo en la PR.

## Migration Plan

Sin datos ni API: solo presentación.

- **Verificación**: `npm run lint`, `npm run lint:tokens`, `npm run test:coverage`, `npm run build`, `npm run test:ssr`, y la suite de navegador para teclado y capturas.
- **Rollback**: revertir el merge. La portada vuelve al frame descartado.

## Open Questions

- El texto, que es relleno de IA y necesita que Ester lo lea antes de publicarse.
- D8, las fotos reales.
