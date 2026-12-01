# Design

## Context

Motivación en `proposal.md` → *Why*. Lo que hace falta saber del código de partida:

- `features/health-care/` es `HealthCare` (`IntroPageSection` con `care.title_section.*`) y `HealthCards` (dos tarjetas con el texto **en inglés en el marcado**, iconos `rc-*.png` con `<img src>` sin `NgOptimizedImage`, `m-12` y `w-4/8`). El único test de cada uno es `should create`.
- La ruta existe (`app.routes.ts`, `path: 'cuidados'`, `data: { seo: 'care' }`) y `seo.care` ya dice «Cuidados y envíos | Sublime». **`/cuidados` no está en `scripts/check-ssr.mjs`**: hoy un prerender roto de esta página no lo vería ninguna puerta.
- El layout ya da `<main class="pt-header">` (80px): la página **no** debe volver a apartarse de la cabecera (D-7).
- **Sí existe un primitivo de diálogo**: `app-modal` (`shared/components/ui/modal/`, con `cdkTrapFocus`, Esc, clic fuera, bloqueo de scroll y `closeLabel` obligatorio), y `app-callout`, `app-badge`, `app-chip`, `app-button`. El encargo de esta propuesta suponía que no había diálogo; lo hay, y aun así no se usa aquí (D-4).
- Existe `shipping.ordinary`/`certified`/`pickup` en `es.json`/`en.json` (modalidades del carrito, change 7): **correo ordinario, certificado y recogida en persona**. El frame dice «estándar o urgente». No coinciden (P-2).
- Patrón de datos ya fijado por las páginas anteriores: constantes en `features/<x>/consts/` con claves de i18n y SVG como arrays de trazos (`home/consts/guarantees.const.ts`), texto solo por Transloco, mismo conjunto de claves en `es` y `en`, cero cadenas de interfaz en marcado o `.ts`.
- Tokens (leídos de `src/tailwind.css`): escala hasta 48px (`text-h1/h2/h3`, `text-title-sm`, `text-lead`, `text-body-lg/md/sm`, `text-label-md/sm/xs`, `text-cta`), `tracking-label` y `tracking-eyebrow`, radios `rounded-field` 2, `rounded` 4, `rounded-md` 6, `rounded-lg` 8, `rounded-chip`/`rounded-xl` 12, espaciado `xs/sm/md/lg/xl`, `gutter`, `margin-safe`, `max-w-content`, `max-w-lead` 448 y `max-w-lead-lg` 576, `shadow-ambient` y `shadow-raised`. **No hay `--radius-card`** (se borró en la portada) ni tamaño entre 24 y 48.

## Fuente de las medidas

Pantalla de Stitch **`67ff104bf45a45a0ae64d1a9a53cb1e6`**, «WEB Cuidados y Tiempos», 6990px de alto. `tailwind.config` del frame (compartido con las otras pantallas):

- Colores: la misma paleta MD3 de `src/tailwind.css` (`primary #172014`, `deep-moss #2c3528`, `secondary #54634c`, `surface #f8faf0`, `forest-mist #d2dcd0`, `sage-leaf #8c9c82`, `secondary-fixed #d7e8cb`, `secondary-container #d4e5c8`, `on-surface-variant #444841`, `outline-variant #c5c7bf`).
- **Radios desplazados**: `DEFAULT` 2px, `rounded-lg` **4px**, `rounded-xl` **8px**, `rounded-full` **12px (no es una píldora)**. `rounded-2xl` **no** está sobrescrito: son 16px de Tailwind.
- Escala de Tailwind por defecto (unidad de 4px): `text-xs` 12/16, `text-sm` 14/20, `text-base` 16/24, `text-lg` 18/28, `text-xl` 20/28, `text-2xl` 24/32, `text-3xl` 30/36, `text-4xl` 36/40, `text-5xl` 48/1. `tracking-wider` 0.05em, **`tracking-widest` 0.1em**, `tracking-tight` -0.025em. Pesos: `font-medium` 500, `font-bold` 700, `font-extrabold` 800.
- Fuente: Nunito Sans. Fondo del cuerpo: blanco (el nuestro, `surface-container-lowest`, ya lo es).
- Puntos de ruptura del frame: `sm:` 640, `md:` 768, `lg:` 1024. Esta pantalla usa los tres: la banda de valores, los consejos y la sección oscura cambian en **`md:`**; la tarjeta de línea parte en dos columnas en **`lg:`**.

### Escala del diseño, y dónde no coincide con la nuestra

El frame escribe `text-xs`, `text-sm`... y **un `text-[11px]`**. Ninguno se copia tal cual: o hay token, o se elige el más cercano y se anota.

| Clase del frame | Valor real | Nuestra clase | Diferencia |
| --- | --- | --- | --- |
| `text-3xl md:text-5xl font-extrabold tracking-tight leading-tight` (h1) | 30 → 48px, 800, -0.025em | `text-h2 md:text-h1 font-extrabold` | móvil **32 en vez de 30** (no hay escalón; mismo criterio que contacto). El token ya lleva el tracking |
| `text-2xl md:text-3xl font-extrabold tracking-tight` (h2 oscuro) | 24 → 30px | `text-h3 md:text-h2 font-extrabold` | desde `md:` **32 en vez de 30** |
| `text-2xl font-bold` (h3 de línea) | 24/32, 700 | `text-h3 font-bold` | interlineado 33,6 en vez de 32; peso 700 sobre el 600 del token |
| `text-lg md:text-xl font-bold` (h4 de cuidados) | 18 → 20px | `text-title-sm font-bold` | desde `md:` **18 en vez de 20** |
| `text-3xl font-extrabold` (cifra «3-5») | 30/36, 800 | `text-h2 font-extrabold tracking-normal` | **32 en vez de 30**; `tracking-normal` anula el -0.02em del token |
| `text-3xl md:text-4xl font-extrabold` (cifra del envío) | 30 → 36px | `text-h2 font-extrabold tracking-normal` | **32 fijo**: 36 no tiene token |
| `text-base md:text-lg` (entradilla) | 16 → 18px | `text-body-md md:text-body-lg` | interlineado 1.6 en vez de 1.625 |
| `text-sm` | 14/20 | `text-body-sm` | interlineado 20,02 |
| `text-xs` (texto corrido) | 12/16 | `text-label-sm` + `leading-normal` (o `leading-relaxed` donde el frame lo pone) | **`text-label-sm` trae interlineado 1**: sin el `leading-*` un párrafo de dos líneas se pisa. La clase `leading-*` se pone **y se mide** (ver riesgo 2) |
| `text-xs font-bold uppercase tracking-widest` (etiquetas) | 12px, 700, 0.1em | `text-label-sm font-bold uppercase tracking-eyebrow` | ninguna |
| `text-xs font-bold uppercase tracking-wider` | 12px, 700, 0.05em | `text-label-sm font-bold uppercase tracking-label` | ninguna |
| `text-sm font-bold uppercase tracking-wider` (títulos de valores) | 14px, 700, 0.05em | `text-label-md font-bold uppercase tracking-label-md` | peso 700 sobre el 600 recomendado |
| **`text-[11px]`** (pie de tarjetas oscuras) | 11px | **`text-label-sm`** (12px) | **+1px**. No hay token de 11 y `text-label-xs` (10) sería más pequeño. No se escribe el valor entre corchetes |
| `text-xs md:text-sm` (cuerpo de valores y de devoluciones) | 12 → 14px | `text-label-sm leading-normal md:text-body-sm` | ninguna, con la salvedad del interlineado |

**Radios del frame → nuestros**: `rounded-full` (12px) → **`rounded-chip`**; `rounded-xl` (8px) → **`rounded-lg`**; `rounded-lg` (4px) → **`rounded`**; `rounded-2xl` (16px) → **`rounded-2xl`** de Tailwind **si la tarea 0.1 comprueba que compila a 16px** (no hay token propio; la portada no lo necesita); si no compila, se añade `--radius-card` con este consumidor delante (la lección de D-7 de la portada) y se anota.

**Sombras del frame → nuestras**: `shadow-xs` y `shadow-sm` → **`shadow-raised`** (son sombras de 1-2px; no se usa ninguna pesada). La sección oscura lleva `shadow-sm`: sobre un fondo `deep-moss` casi no se ve, pero se mantiene `shadow-raised` por fidelidad.

**Colores del frame que no podemos copiar**: `bg-white`, `text-white`, `bg-white/10`, `border-white/15`, `text-white/70` son colores genéricos (prohibidos). El equivalente exacto está en la paleta: `bg-surface-container-lowest` (#fff), `text-on-primary` (#fff), `bg-on-primary/10`, `border-on-primary/15`, `text-on-primary/70`. Con el modificador de opacidad sobre un token de tema, `lint:tokens` los acepta (se comprueba en 0.1).

**`backdrop-blur-md` de las tarjetas oscuras**: el fondo de detrás es un color plano (`deep-moss`), así que el desenfoque **no puede verse**. Se omite; no hay nada que perder y es un coste de pintura menos.

**Ancho de página**: el frame usa `max-w-[1240px]` (valor arbitrario, y 1240 incluye el relleno lateral). Nuestro contenedor es **`max-w-content` (1200px)**, el de todas las páginas. Con `md:px-10` el contenido mide 1120px donde el frame mide 1160. Se acepta (desviación D-1).

## Estructura y espaciado reales del frame (autoridad)

Todo lo que sigue está leído del HTML de la pantalla, hijo por hijo: el `space-y-*` del padre da margen a **cada hijo**, algunos hijos llevan relleno propio y la dirección de las filas importa. **Si una tabla de otra sección contradice esta, manda esta.**

**Contenedor `<main>`**: `pt-32 pb-24 px-4 sm:px-6 md:px-10 max-w-[1240px] mx-auto`.
- `pt-32` son 128px porque el frame lleva una cabecera fija de 80px: 80 + 48 de aire. **Nuestro layout ya pone los 80** (`pt-header`), así que la página lleva **`pt-lg` (48px)**. Con `pt-32` quedaría una franja de 128px (D-7).
- `pb-24` = 96px (no hay token; la base numérica de Tailwind lo emite). `px-sm sm:px-md md:px-10`: 16 → 24 → 40px (`px-sm` y `px-md` son tokens; 40 no, y `md:px-10` emite).
- `max-w-content mx-auto`.
- **Los hijos del `<main>` no llevan `space-y`**: cada bloque lleva su propio `mb-*`. Hueco real entre bloques = el `mb` del de arriba: hero **64 móvil / 80 `md:`**, banda de valores **64**, líneas **80**, sección oscura **80** en el frame (y luego el `pb-24`). **Aquí la sección oscura no lleva `mb-20`**: ese margen separaba la segunda banda de valores, que no se implementa (D-2); bajo la sección quedan solo los 96px del `pb-24`.

### 1. Cabecera (hero)

`<section class="mb-16 md:mb-20 text-center max-w-3xl mx-auto">`. `max-w-3xl` = 48rem = **768px**; la página no declara `--spacing-3xl`, así que `max-w-3xl` resuelve a contenedor (se comprueba en 0.1). Hijos, sin `space-y` (cada uno con su `mb`):

| Hijo | Clases del frame → nuestras | Medidas |
| --- | --- | --- |
| Etiqueta | `inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary-container/70 text-on-secondary-container text-xs font-bold tracking-widest uppercase mb-4 border border-secondary-fixed` → `care-pill` variante `hero`: `rounded-chip`, `text-label-sm font-bold uppercase tracking-eyebrow` | `px` 14px, `py` 6px, gap 8px, **16px debajo**. Icono `spa` de 12-16px: **se descarta** (D-5). Contraste del texto sobre el fondo compuesto: **4,99:1** (límite 4,5: se mide en 5.2) |
| `<h1>` | `text-3xl md:text-5xl font-extrabold text-deep-moss tracking-tight leading-tight mb-5` → `text-h2 md:text-h1 font-extrabold text-deep-moss` | **20px debajo** (`mb-5`). `leading-tight` (1.25) **no se copia**: el interlineado lo da el token (1.08 a 48px, 1.2 a 32px) |
| Nota de plazos (añadida tras design-qa) | — → `text-body-sm italic text-on-surface-variant` en un `<p class="mt-sm">` bajo la entradilla | **16px** sobre ella, 14px; «Plazos orientativos: empiezan a contar cuando hablamos y confirmas el pago». No altera ninguna otra distancia (la cabecera crece por dentro) |
| Entradilla | `text-base md:text-lg text-on-surface-variant leading-relaxed font-normal` → `text-body-md md:text-body-lg text-on-surface-variant` | sin margen inferior (es el último). Ancho: el padre, 768px |

### 2. Banda de tres valores (**una sola vez**, D-2)

`<section class="mb-16 border border-outline-variant/60 rounded-xl p-6 md:p-8 bg-white">` → `mb-16 border border-outline-variant/60 rounded-lg p-6 md:p-8 bg-surface-container-lowest`. El borde es decorativo (separa una tarjeta, no identifica un control): 1,36:1 sobre blanco, aceptable aquí.

- Rejilla: `grid grid-cols-1 md:grid-cols-3 gap-6 items-center`. **Tres columnas desde `md:` (768), no desde `lg:`.** Gap 24px en las dos direcciones. A 1280: tarjeta de 1120px, relleno 32, interior 1056, **columna de 336px**.
- Cada elemento: `flex items-start gap-4` (16px entre caja y texto).
- Caja de icono: `w-12 h-12 shrink-0 rounded-lg flex items-center justify-center shadow-xs` → **48×48**, `rounded` (4px), `shadow-raised`. Colores por elemento: (1) `bg-deep-moss text-white`, (2) **`bg-sage-leaf text-white` = 2,92:1, no llega al 3:1 de la SC 1.4.11 para un gráfico con significado**, (3) `bg-surface-variant text-deep-moss`. **Traducción**: (1) `bg-deep-moss text-on-primary`, (2) **`bg-secondary text-on-secondary`** (6,43:1; conserva el verde y cumple), (3) `bg-surface-variant text-deep-moss` (9,84:1). Icono de 24px (`text-2xl` de la fuente de iconos) dentro.
- Texto: `<h2 class="text-sm font-bold uppercase tracking-wider text-deep-moss mb-0.5">` + `<p class="text-xs md:text-sm text-on-surface-variant leading-normal">`. **Son tres `<h2>` en el frame y no deben serlo**: antes de las tarjetas de línea (que son `<h3>` en el frame) darían un esquema inverso. En nuestro marcado la banda es **una `<ul>`** cuyos títulos son `<p>`/`<strong>`, con **un `<h2 class="sr-only">`** que la nombra (el mismo patrón de `guarantees.title` en la portada). El título pasa a **14px/700 `tracking-label-md`**, **2px** sobre el texto (`mb-0.5`).

### 3. Las tres líneas de producto

Contenedor: `<div class="md:space-y-16 mb-20 space-y-6">` → **24px entre tarjetas en móvil y 64px desde `md:`**; **80px debajo**. `space-y` pone el margen en cada tarjeta menos la primera.

**Tarjeta (`<article>`)**: `bg-surface-container-lowest border border-outline-variant/70 rounded-xl overflow-hidden shadow-xs` → `rounded-lg` (8px), `shadow-raised`, `overflow-hidden` se mantiene (los bordes interiores no se salen del radio).
**Rejilla**: `grid grid-cols-1 lg:grid-cols-12 gap-0`. **Apilada hasta `lg:` (1024px)**, no desde `md:`. Entre 768 y 1023 las dos columnas son dos bloques apilados, y los consejos sí van a dos columnas (ver más abajo): mide y comprueba ahí.

**Columna izquierda**: `lg:col-span-4 p-6 md:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-outline-variant/60 bg-white`.
- 4 de 12 columnas **sin gap**: a 1280 (contenido 1120, menos 2px de borde de la tarjeta = 1118) son **372,7px**; la derecha, **745,3px**.
- Relleno 24 → 32px. Separador: filete **abajo** hasta `lg:`, y a la **derecha** desde `lg:`. `justify-between`: el bloque de texto arriba, **la caja de tiempo pegada al fondo** de la columna (que estira a la altura de la derecha).

Hijos del bloque de texto (sin `space-y`; cada uno con su `mb`):

| Hijo | Frame → nuestro | Hueco |
| --- | --- | --- |
| Insignia | `inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed text-deep-moss text-xs font-bold uppercase tracking-wider mb-3` → `care-pill` variante `line`: `rounded-chip`, `text-label-sm font-bold uppercase tracking-label` | `px` 12, `py` 4, **12px debajo**. Icono de 14px: se descarta. Texto `deep-moss` sobre `secondary-fixed`: 9,89:1 |
| `<h3>` | `text-2xl font-bold text-deep-moss mb-1` → **`<h2>`** `text-h3 font-bold text-deep-moss` | **4px debajo**. Pasa de `h3` a `h2`: la banda ya no lleva `<h2>` visibles (arriba) y el esquema queda h1 → h2 (línea) → h3 (cuidados) |
| Subtítulo | `text-xs font-bold text-secondary uppercase tracking-widest mb-3` → `text-label-sm font-bold text-secondary uppercase tracking-eyebrow` | **12px debajo**. `secondary` sobre blanco 6,43:1 |
| Descripción | `text-sm text-on-surface-variant leading-relaxed mb-6` → `text-body-sm text-on-surface-variant leading-relaxed` | **24px debajo**. Entre la descripción y la caja de tiempo, `justify-between` puede dejar más; **24 es el mínimo** |

**Caja de tiempo**: `rounded-lg p-4 border border-outline-variant/50 bg-surface-container-low` → `rounded p-4` (4px, 16px de relleno), `border border-outline-variant/50`, `bg-surface-container-low`. Hijos:
1. Etiqueta: `text-xs uppercase tracking-wider text-secondary font-bold block mb-1` → `text-label-sm font-bold uppercase tracking-label text-secondary block mb-1` (4px debajo). `secondary` sobre `surface-container-low`: 5,84:1.
2. Fila de cifra: `flex items-baseline gap-2` — `<span text-3xl font-extrabold text-deep-moss>` (cifra, **`text-h2 font-extrabold tracking-normal`**) y `<span text-sm font-bold text-on-surface>` (unidad, `text-body-sm font-bold text-on-surface`). Alineados por la línea base, **8px** entre ellos.
3. **Solo la línea 3**: `<div class="text-xs text-secondary font-medium mt-0.5">(hasta 7 días laborables según disponibilidad técnica)</div>` → `text-label-sm font-medium text-secondary mt-0.5` (**2px** sobre ella). Es el dato P-1.
4. Detalle: `mt-2 text-xs text-on-surface-variant flex items-center gap-1.5 pt-2 border-t border-outline-variant/40` → `mt-2 pt-2 border-t border-outline-variant/40 text-label-sm leading-normal text-on-surface-variant`: **8px** de margen, filete, **8px** de relleno. El icono (14px) se descarta y con él el `flex`/`gap-1.5`: es texto solo.

**Columna derecha**: `lg:col-span-8 p-6 md:p-8 flex flex-col justify-between bg-surface-container-lowest`. Dos bloques: el de cuidados arriba y **el consejo final abajo** (`justify-between`).
- Cabecera de cuidados: `flex items-center gap-2 mb-4` — icono de 24px `text-sage-leaf` (**se descarta**, D-5) y `<h4 class="text-lg md:text-xl font-bold text-deep-moss">` → **`<h3>` `text-title-sm font-bold text-deep-moss`**. **16px** debajo. Sin el icono la cabecera es solo el título.
- Rejilla de consejos: `grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-on-surface-variant`. **Dos columnas desde `md:` (768)**, gap 16px. A 1280: interior de 681,3px, **columnas de 332,7px**.
- Cada consejo: `flex gap-3 items-start p-3.5 rounded-lg bg-surface-container-low/50 border border-outline-variant/30` → **`flex items-start gap-3 p-3.5 rounded`** (4px), `bg-surface-container-low/50`, `border border-outline-variant/30`. Relleno **14px** (`p-3.5` emite), gap **12px** entre icono y texto. Icono de 18px (`text-lg`) con `mt-0.5` (2px) y `shrink-0`, `text-deep-moss`. Bloque de texto: `<strong class="text-deep-moss block text-sm font-bold mb-0.5">` → `text-body-sm font-bold text-deep-moss block mb-0.5` (**2px** debajo) y `<p class="text-xs leading-relaxed">` → `text-label-sm leading-relaxed` (12px/19,5px). Conserva `text-on-surface-variant` (8,9:1 sobre el fondo compuesto). **`<strong>` no es un encabezado**: es el título de un consejo dentro de un `<ul>`; la lista es el elemento semántico, no cuatro `div`.
- Consejo final: `mt-4 pt-3 border-t border-outline-variant/40 flex items-center gap-2 text-xs text-secondary font-medium` → `mt-4 pt-3 border-t border-outline-variant/40 text-label-sm leading-normal font-medium text-secondary`: **16px** de margen, filete, **12px** de relleno. Icono de 16px: se descarta. **`secondary` sobre blanco: 6,43:1.**

### 4. Envío y empaquetado (sección oscura)

`<section class="mb-20 bg-deep-moss text-white rounded-2xl p-8 md:p-12 shadow-sm">` → `mb-20 bg-deep-moss text-on-primary rounded-2xl p-8 md:p-12 shadow-raised`. Relleno **32 → 48px**. Dentro: `max-w-4xl mx-auto` (**896px**, `4xl` resuelve a contenedor como `3xl`). A 1280: sección de 1120px, relleno 48, interior 1024, **contenido de 896px centrado**.

Hijos del contenedor interior (sin `space-y`):

| Hijo | Frame → nuestro | Medidas |
| --- | --- | --- |
| Cabecera | `text-center mb-8` | **32px** debajo |
| · Etiqueta | `inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-highest/20 text-forest-mist text-xs font-bold uppercase tracking-widest mb-3 border border-forest-mist/20` → `care-pill` variante `shipping`: `rounded-chip`, `text-label-sm font-bold uppercase tracking-eyebrow text-forest-mist` | `px` 12, `py` 4, **12px debajo**. `forest-mist` sobre el fondo compuesto: **5,24:1** |
| · `<h2>` | `text-2xl md:text-3xl font-extrabold tracking-tight mb-2` → `text-h3 md:text-h2 font-extrabold` | **8px debajo** |
| · Entradilla | `text-forest-mist text-sm max-w-xl mx-auto leading-relaxed` → `text-body-sm text-forest-mist max-w-lead-lg mx-auto leading-relaxed` | **`max-w-xl` compilaría a 80px** (`--spacing-xl`): se usa **`max-w-lead-lg`** (576px), el mismo caso que «En el taller» de la portada. `forest-mist` sobre `deep-moss`: 9,04:1 |
| Rejilla de tarjetas | `grid grid-cols-1 md:grid-cols-2 gap-6` | **Dos columnas desde `md:`**, gap 24px. A 1280: **436px** cada una |
| Fila de devoluciones | `mt-6 …` | **24px** sobre ella |

**Tarjeta de envío** (las dos iguales): `bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/15 flex flex-col justify-between` → `bg-on-primary/10 rounded-lg p-6 border border-on-primary/15 flex flex-col justify-between`. Relleno **24px**. Dentro, dos bloques (`justify-between`: el de arriba y el pie pegado al fondo):
- Fila superior: `flex items-center justify-between mb-3` — etiqueta `text-xs font-bold tracking-widest uppercase text-forest-mist` (→ `text-label-sm font-bold tracking-eyebrow uppercase text-forest-mist`, **en un `<h3>`**, ver abajo) a la izquierda y el icono (`local_shipping` / `pin_drop`, 24px, `text-secondary-fixed`) a la derecha. **12px** debajo.
- Cifra: `text-3xl md:text-4xl font-extrabold text-white` → `text-h2 font-extrabold tracking-normal text-on-primary`. **4px** debajo en la tarjeta de envío (`mb-1`), **8px** en la de entrega en mano (`mb-2`: su cifra es «Sureste de Madrid» y no lleva tarifa debajo).
- Tarifa (**solo en la de envío**): `text-xs font-bold text-secondary-fixed mb-3` → `text-label-sm font-bold text-secondary-fixed mb-3` (**12px** debajo). `secondary-fixed` sobre la tarjeta: 7,25:1.
- Texto: `text-xs text-forest-mist/90 leading-relaxed mb-4` → `text-label-sm leading-relaxed text-forest-mist/90 mb-4` (**16px** debajo). **5,72:1** sobre la tarjeta.
- Pie: `text-[11px] text-white/70 flex items-center gap-1.5 pt-3 border-t border-white/10` → `text-label-sm text-on-primary/70 pt-3 border-t border-on-primary/10` (**12px** de relleno, el icono de 14px se descarta). **5,55:1**. **`text-[11px]` → 12px** (ver escala).

**Fila de devoluciones**: `mt-6 bg-white/10 backdrop-blur-md rounded-xl p-5 border border-white/15 flex flex-col sm:flex-row items-start sm:items-center gap-4 text-forest-mist` → `mt-6 bg-on-primary/10 rounded-lg p-5 border border-on-primary/15 flex flex-col sm:flex-row items-start sm:items-center gap-4 text-forest-mist`. Relleno **20px**; apilada hasta `sm:` (640) y en fila después; gap 16px.
- Caja de icono: `w-10 h-10 shrink-0 rounded-lg bg-surface-container-highest/20 text-secondary-fixed flex items-center justify-center border border-forest-mist/20` → **40×40**, `rounded` (4px), `bg-surface-container-highest/20`, `border border-forest-mist/20`. Icono de 20px.
- Texto: `flex-1 text-xs md:text-sm leading-relaxed` → `flex-1 text-label-sm leading-relaxed md:text-body-sm`. Título `<strong class="text-white font-bold block mb-0.5 text-xs uppercase tracking-wider">` → **`<h3>`** `text-label-sm font-bold uppercase tracking-label text-on-primary mb-0.5` (**2px** debajo); párrafo `text-forest-mist/90 text-xs mb-3` → `text-label-sm text-forest-mist/90` **sin `mb-3`**: el `mb-3` del frame separaba el párrafo de los dos botones, que aquí no existen (D-4, D-6).
- **Los dos botones (`Ver Políticas Completas`, `Descargar Guía en PDF`) no se implementan** (D-4, D-6).

**Encabezados de las dos tarjetas de envío y de la fila**: el frame los pone en `<span>`/`<strong>`. Los tres pasan a **`<h3>`** (hijos del `<h2>` «Tiempos de envío y empaquetado»), de modo que un lector de pantalla navegue por ellos.

### 5. Segunda banda de tres valores (final de la página)

`<section class="rounded-2xl p-8 md:p-14 text-center border border-outline-variant/60 max-w-4xl mx-auto bg-white">` con **los mismos tres elementos**. **No se implementa** (D-2).

### Puntos del HTML fáciles de resumir mal

- **Hueco entre el h1 y la entradilla**: 20px (`mb-5`); el de la etiqueta al h1, 16px (`mb-4`). Son dos valores distintos, no un `space-y` común.
- **La banda de valores se pasa a una columna hasta `md:`**, no hasta `lg:`; los consejos a una columna hasta `md:`; la tarjeta de línea hasta `lg:`. Tres puntos de ruptura en la misma página.
- **El hueco entre tarjetas de línea cambia de 24 a 64px** en `md:`, no es fijo.
- **El pie de las tarjetas oscuras es 11px**, no 12.

## Lo que el diseño pide y nuestras reglas prohíben

| En el diseño | Por qué no vale | Traducción |
| --- | --- | --- |
| `max-w-[1240px]` | valor arbitrario | `max-w-content` (1200px); **-40px** de ancho respecto al frame |
| `text-[11px]` | tamaño fuera de la escala y valor arbitrario | `text-label-sm` (12px) |
| `bg-white`, `text-white`, `bg-white/10`, `border-white/15`, `text-white/70` | colores genéricos de Tailwind | `bg-surface-container-lowest`, `text-on-primary`, `bg-on-primary/10`, `border-on-primary/15`, `text-on-primary/70` |
| `bg-sage-leaf text-white` (icono 2 de la banda) | 2,92:1, gráfico sin 3:1 (SC 1.4.11) | `bg-secondary text-on-secondary` (6,43:1) |
| `text-sage-leaf` en el icono de la cabecera de cuidados | decorativo y descartado con el icono | sin icono |
| `max-w-xl` | compila a **80px** con nuestros tokens | `max-w-lead-lg` (576px) |
| `max-w-3xl`, `max-w-4xl` | por comprobar (no hay `--spacing-3xl/4xl`, así que deben resolver a contenedor) | se miden en 0.1; si compilan a otra cosa, `max-w-content` con `mx-auto` y el ancho por padding |
| `rounded-full` (12px), `rounded-xl` (8px), `rounded-lg` (4px) | la escala está desplazada | `rounded-chip`, `rounded-lg`, `rounded` (tabla de arriba) |
| `rounded-2xl` | 16px: no hay token en nuestra escala (se borró en la portada) | `rounded-2xl` de Tailwind si compila (0.1); si no, `--radius-card` |
| `shadow-xs`, `shadow-sm` | sombras de Tailwind con negro puro | `shadow-raised` |
| `backdrop-blur-md` | efecto invisible sobre un fondo plano | se omite |
| `leading-tight` en el h1 | pisa el interlineado del token | el token manda |
| `transition-all duration-200` en los botones oscuros | transición rápida (mínimo 300) | los botones no se implementan |
| `text-base`, `text-sm`, `text-xs`, `text-lg`, `text-xl`, `text-2xl`, `text-3xl`, `text-4xl`, `text-5xl` | pisan la escala | tabla «Escala del diseño» |
| `<h2>` en cada valor de la banda y `<h3>`/`<h4>` saltándose niveles | esquema de encabezados roto | h1 → h2 por línea y por sección → h3; banda con un `<h2 class="sr-only">` |
| Iconos de la fuente Material Symbols | no hay fuente de iconos ni la habrá | SVG en línea (D-5) |
| `<button>` que abre un modal y `<button>` que llama a `window.print()` | ver D-4 y D-6 | no se implementan |

## Goals / Non-Goals

**Goals:**

- Que `/cuidados` cuente de verdad cuánto tarda cada línea, cómo se cuida y cuándo llega el pedido.
- Un esquema de encabezados correcto (un `<h1>`) y todo el texto traducido en los dos idiomas.
- Que ningún control prometa algo que no hace.
- Que los datos de negocio (plazos, tarifa, umbrales) vivan en un solo sitio y se cambien sin tocar el marcado.
- Que lo no confirmado por Ester no se publique como hecho.

**Non-Goals de diseño:**

- No se introduce librería de iconos, ni componente genérico `app-icon` en `shared/`: `care-icon` es **local** a la feature y la portada ya resolvió sus tres SVG sin él. Si otro change necesita iconos, se promociona entonces.
- No se generaliza `craft-line` ni `care-pill` a `shared/`: tienen un solo consumidor.
- No se unifica con `shipping.*` del carrito: es del change 7.

## Decisions

### D-1. El contenedor es `max-w-content` y la página queda 40px más estrecha que el frame

El frame mide 1240px con relleno incluido (1160 de contenido). Nuestro `max-w-content` es 1200px con `md:px-10`: 1120 de contenido. Las dos columnas de línea (4/8) quedan en 372,7 y 745,3px frente a 386,7 y 773,3 del frame. Añadir un token de 1240px solo para esta página contradice el resto del sitio, que ya usa los 1200; la desviación se anota en el informe de comparación.

*Alternativa descartada:* un token `--container-page: 77.5rem`. Obliga a las demás páginas a elegir entre dos anchos.

### D-2. La banda de tres valores se renderiza **una vez**, arriba

El frame trae el mismo bloque (mismos tres títulos, mismos tres textos) arriba y, dentro de una sección «Personalized Artisan Support», al final de la página. Es contenido duplicado: dos veces lo mismo en la misma página no informa y un lector de pantalla lo lee dos veces. **Se implementa la primera (arriba)**, que es la que da contexto antes de las líneas. La de abajo ocupa el lugar donde el frame cierra la página, y aquí lo cierra la sección oscura.

Además, la portada tiene ya su «banda de garantías» (`guarantees.*`) con tres elementos de la misma forma. Los textos son distintos, pero **la forma es la misma**: si más adelante se quiere un solo componente, la banda de la portada y esta se unificarían. **No se hace aquí** (un componente base por change; `guarantees-band` vive en `features/home`).

*Recomendación abierta:* si Ester prefiere la versión de abajo (que en el frame se llama «Personalized Artisan Support», un nombre que sugiere atención personalizada y no los tres valores), cambia el texto y se renderiza donde ella diga; el componente `care-highlights` no cambia.

### D-3. Las tres líneas son **datos**, no tres copias del marcado

Los tres `<article>` del frame son **estructuralmente idénticos**: solo cambian el contenido y un detalle (la línea 3 lleva una nota extra). Se escribe un componente `craft-line` y una lista:

```ts
// features/health-care/consts/care-lines.const.ts
export interface CareTip { readonly id: string; readonly icon: CareIconId }
export interface CareLine {
  readonly id: 'resin' | 'wire' | 'totes';
  readonly days: { readonly min: number; readonly max: number };
  readonly maxDaysNote: boolean;        // la línea 3: «hasta 7 días laborables…»
  readonly tips: readonly CareTip[];    // cuatro
}
export const CARE_LINES: readonly CareLine[] = [ /* resin, wire, totes */ ];
```

Las claves de texto se **derivan** del `id` (`care.lines.<id>.title`, `care.lines.<id>.tips.<tipId>.title`...) con un helper que las construye en un solo sitio y que el spec de paridad recorre. Los **números** (3-5, 2-4, 2-3, 7) son datos, no cadenas de i18n: se pintan con una interpolación, y la unidad («días laborables» / «business days») es `care.lines.unit`. Si Ester dice que la línea de alambre no existe, **se borra una entrada**.

### D-4. «Ver Políticas Completas»: **no se implementa; no se publica el modal aquí**

El botón abre un diálogo `role="dialog"` con cinco secciones (piezas por encargo, garantía y daños, **piezas de catálogo: 14 días naturales**, envíos y entregas, carácter artesanal y fornituras) más «Descargar en PDF» y «Cerrar». Hay tres razones para no implementarlo, y la primera no es técnica:

1. **Es texto contractual escrito por una IA**: «14 días naturales para solicitar la devolución», «24-48 horas para notificar daños», «reposición o reparación artesanal gratuita de inmediato», «acero inoxidable antialérgico». Una política de devoluciones publicada **obliga** a la tienda. Ninguna cifra ha pasado por Ester (P-5).
2. **Se solapa con el change 14** (`policy-returns-page`), cuya fila dice textualmente «el texto sale del carrito y de Cuidados». La política tendrá su página; publicar la misma política dentro de un diálogo aquí la duplicaría en dos sitios que habría que mantener iguales.
3. **El cambio de enlazar es de una línea cuando exista la página** (D-3 de la portada: los enlaces a páginas que no existen no se ponen).

Sí existe `app-modal` (primitivo con trampa de foco, Esc, bloqueo de scroll y `closeLabel` obligatorio), así que **no hay obstáculo técnico**: si el usuario prefiere el modal ahora, es un cambio acotado, pero con el texto **de P-5 recortado** (sin las cifras de 14 días y 24-48 h) hasta que Ester las dé. La fila de devoluciones se queda con su párrafo y sin botones.

*Recomendación:* dejar el modal para el change 14, que decidirá si es un modal o una página.

### D-5. Iconos: SVG en línea, 18 de los ~38 del frame, en un componente local

El frame usa Material Symbols (una fuente). Nuestro sistema no tiene fuente ni librería de iconos, y la portada resolvió sus tres con trazos en una constante. Aquí hay ~38 usos, así que el patrón de «un `<svg>` pegado en la plantilla» no escala: se crea **`care-icon`** (local), `OnPush`, con `input.required<CareIconId>()`, `size` y un `<svg aria-hidden="true" focusable="false">` que pinta los trazos de `CARE_ICONS: Record<CareIconId, readonly string[]>` (viewBox 24, trazo de 1,5, `currentColor`, como `guarantees.const.ts`).

**Se conservan (18)**, los que añaden información:

| Dónde | Icono del frame | Equivalente de trazo |
| --- | --- | --- |
| Banda de valores (3) | `handyman`, `hourglass_top`, `nest_eco_leaf` | martillo, reloj de arena, regalo |
| Consejos de resina (4) | `wb_sunny`, `soap`, `pool`, `cleaning_services` | sol, pulverizador, olas, destellos |
| Consejos de alambre (4) | `do_not_disturb_on`, `bed`, `dry`, `auto_fix_high` | prohibido, cama, gotas con tachón, destellos |
| Consejos de tote (4) | `turn_slight_right`, `sanitizer`, `air`, `iron` | flecha de dar la vuelta, gotas, viento, plancha |
| Tarjetas de envío (2) | `local_shipping`, `pin_drop` | camión, marcador de mapa |
| Devoluciones (1) | `assignment_return` | paquete con flecha de vuelta |

Se toman de la familia **Lucide** (licencia ISC), que es de donde vienen los trazos de `guarantees.const.ts`, y van en `care-icons.const.ts`.

**Se descartan (~20)**, los que repiten o decoran: el de cada etiqueta (`spa`, `water_drop`, `architecture`, `shopping_bag`, `local_shipping` de la etiqueta oscura), el de cada título de cuidados (`spa`, `shield_moon`, `local_laundry_service`), los tres del detalle de la caja de tiempo (`schedule`, `handyman`, `local_fire_department`), los tres del consejo final (`inventory_2`, `home_pin`, `eco`), los dos del pie de las tarjetas oscuras (`check_circle`, `chat`) y los de los botones que no se implementan (`visibility`, `download`).

**Decorativos**: `aria-hidden="true"`, sin `<title>`, siempre junto a un texto que dice lo mismo. Ninguno es el único portador del significado.

**Riesgo**: esta propuesta no incluye los trazos; los escribe el `developer` y **se comprueban mirando la captura**. Un trazo que no se reconoce se omite y su consejo se queda sin icono (el diseño aguanta: el texto lo dice todo).

*Alternativa descartada:* dejar todos los iconos fuera. La banda y los consejos pierden el único elemento no textual y la página se lee como una pared de texto de 12px.

### D-6. «Descargar Guía en PDF»: **no se implementa**

El botón llama a `window.print()`: imprime **la página entera** (cabecera, pie, carrito, banda de valores), no una guía. No genera ningún PDF ni hay ninguno que descargar. Tres problemas:

1. El nombre promete un archivo que no existe. Es el patrón de «control que no hace lo que dice» que los changes anteriores se han negado a publicar.
2. `window` y `document` **no se tocan directamente** (regla SSR de `angular.md`); habría que ir por `DOCUMENT.defaultView?.print()`.
3. Sin una hoja `@media print`, el resultado impreso es la web tal cual.

*Recomendación:* no implementarlo. Si Ester quiere una guía imprimible, es **su propio change**: un `@media print` que oculte cabecera y pie, y un botón rotulado «Imprimir esta página». Se anota como propuesta, no se mezcla aquí.

### D-7. La página lleva `pt-lg`, no `pt-32`

Ver «Contenedor `<main>`»: el frame pone `pt-32` (128px) **porque su cabecera es fija y tapa los 80 primeros**; nuestro layout ya reserva esos 80px con `pt-header`. Copiar `pt-32` dejaría 128px extra entre la cabecera y el `<h1>` (208 en total). Se usa `pt-lg` (48px) y un caso mide la distancia entre la cabecera y el `<h1>`.

### D-8. Los datos de negocio van a `consts/`; las cadenas, a Transloco

| Dato | Dónde |
| --- | --- |
| Días de cada línea (3-5, 2-4, 2-3 y el 7) | `care-lines.const.ts` (números) |
| Horas de envío (24-72), tarifa (3,99), umbral (45) | `care-shipping.const.ts` (números) |
| Municipios de la entrega en mano | `care-shipping.const.ts`: **`HAND_DELIVERY_TOWNS: readonly string[] = []`** (D-9) |
| «días laborables», «Tiempo de fabricación», el resto del texto | `es.json` / `en.json` |

La tarifa y el umbral se formatean con `Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR' })` en una función pura de `consts/` (`formatEuro(value, lang)`), de modo que `3,99 €` (es) y `€3.99` (en) salen del mismo número y **el texto traducido no contiene la cifra escrita a mano**. `Intl` existe en Node y en el navegador: es seguro con SSR y no cambia entre servidor y cliente (el idioma lo fija la ruta/preferencia como en el resto del sitio). Si Ester cambia la tarifa, se edita **un número**.

Cuando el change 7 necesite la misma tarifa, **sube el dato a `shared/consts/`** y esta página lo importa de allí. No se adelanta aquí.

### D-9. Qué texto del frame se reescribe o se recorta al implementarlo

Aplicando la decisión del 2026-11-25 («si un texto contradice el negocio, se corrige al implementarlo y se anota»). Cada fila va a la tabla de texto pendiente:

| Frame | Qué pasa | Por qué |
| --- | --- | --- |
| «Empaquetado **biodegradable** y protegido» / «envoltorio **100 % biodegradable**» | se quita «biodegradable» | afirmación sobre un material que nadie ha confirmado; la portada ya retiró «Packaging 100 % consciente… cero plásticos» por lo mismo |
| «Técnica DTF & **Algodón Orgánico**» / «algodón prémium» | «algodón» | misma razón (certificación) |
| «Hilo de Metal, Acero, **Latón & Baños Nobles**», «fornituras hipoalergénicas», «baños nobles» | «Acero inoxidable» y sin «hipoalergénicas» | `config.yaml`: el negocio es resina y **acero inoxidable**; «hipoalergénico» es una promesa de salud |
| «Guárdala en la bolsita individual de tela **que te envío**» | «Guárdala en una bolsita, lejos de otras piezas» | afirma un contenido del paquete |
| «Número de seguimiento incluido en cada envío» | se quita | promesa de servicio sin confirmar; el carrito habla de correo ordinario, que no siempre lleva seguimiento |
| «Plazo según modalidad (**estándar o urgente**)» | «Plazo según la modalidad elegida» | `shipping.ordinary/certified/pickup` ya existen y no son «estándar/urgente» |
| «**Sureste de Madrid**: Perales de Tajuña, Tielmes, Morata de Tajuña y Arganda del Rey» | cifra y lista fuera: «Entrega en mano», titular «A convenir» (design-qa: sin zona confirmada no se promete que sea gratuita) | `/contacto` retiró «Madrid, Spain» y la portada no afirma ubicación; la lista es un dato vacío (`HAND_DELIVERY_TOWNS`) que, **si se rellena, se pinta** |
| «Elaboro cada una de **mis** piezas… en **mi** taller», «Consejo de **mi** taller», «**te doy** solución inmediata» | voz de tienda | primera persona = biografía y promesa que nadie ha dicho en esos términos (P-8) |
| «Coordinación previa directa por WhatsApp o mensaje» | **se conserva** | es el procedimiento de toda la tienda (`/contacto`, `config.yaml`) |
| «Piezas personalizadas no admiten devolución (salvo desperfecto en transporte)» | **se conserva**, sin «te doy solución inmediata» | es la única regla de devolución que el frame pone **en la página** |

### D-10. Una sola tarjeta de línea para tres líneas, y un `care-pill` con tres variantes

Las tres etiquetas redondeadas (cabecera, insignia de línea, etiqueta oscura) no encajan en `app-badge` (`rounded-full` = 9999px frente a 12, `px-sm`/`py-xs` frente a 14/6, `tracking-label` frente a 0,1em, y colores propios) ni en `app-chip` (es un control con estado: lleva `role` y un selector de selección). Un tercer primitivo en `shared/` por tres usos en una página sería prematuro; **`care-pill` es local** con una constante de clases por variante (`hero`, `line`, `shipping`), como `CALLOUT_CLASSES`. Sin texto propio: contenido por `<ng-content>`.

### D-11. El `<h1>` y el esquema de encabezados

```
h1  Cuidados y tiempos de creación
  h2 (sr-only) Lo que nos define                  -- banda de tres valores (ul)
  h2 Joyería en resina                            -- línea 1
    h3 Cómo cuidar tus joyas de resina
  h2 Alambre y fornituras                         -- línea 2
    h3 Cómo cuidar tus piezas de alambre
  h2 Tote bags personalizadas                     -- línea 3
    h3 Cómo lavar y cuidar tu tote bag
  h2 Tiempos de envío y empaquetado               -- sección oscura
    h3 España peninsular
    h3 Entrega en mano
    h3 Piezas personalizadas y devoluciones
```

Un único `<h1>`, ningún salto de nivel. Cierra la fila del roadmap «`/cuidados` y `/contacto` tienen 0 `<h1>`» **para esta página** (la de `/contacto` la cerró su change).

## Resultado de la comparación visual (5.4)

Frame Figma 3:356 abierto (captura 1280×3188), idéntico a la pantalla Stitch 67ff104b…; comparación a 1280, 1024, 768, 390 y 320 px en es y en; sin desviaciones nuevas.

| Elemento | Frame | Implementado | Estado |
| --- | --- | --- | --- |
| Ancho de página | 1240 (contenido 1160) | 1200 (contenido 1120) −40 px (D-1) | aceptada |
| h1 | 30→48, 800, «&» | 48/800 en 1280, interlineado 51,84, «y» | aceptada (móvil 32, sin escalón) |
| Hero, etiqueta | icono `spa` | sin icono | aceptada (D-5) |
| Hero, entradilla | primera persona | voz de tienda es/en | aceptada (D-9, P-8) |
| Banda de valores | 3 col, caja 2 `sage-leaf` | 3 col, caja 2 `secondary` (más oscura) | aceptada (contraste) |
| Segunda banda al final | duplicada | no está | aceptada (D-2) |
| Texto de la banda | «biodegradable» | «protegido y listo para regalar» | aceptada (D-9) |
| Tarjetas de línea | 12 col, 4/8, filete en `lg:` | 4/8 a 1280, apiladas a 1024 y menos, filete abajo | fiel |
| Gap entre tarjetas | 64 | 64 (24 en móvil) | fiel |
| Dark section tras líneas | 80 | 80 | fiel |
| Cifras 3-5 / 2-4 / 2-3 | 30 | 32, tracking-normal | aceptada |
| Insignias y títulos de cuidados | icono | sin iconos | aceptada (D-5) |
| Subtítulo de línea | «Hilo de Metal, Acero, Latón & Baños Nobles» | «Hilo de metal y acero inoxidable» | aceptada (D-9) |
| Descripción del alambre | «fornituras hipoalergénicas» | quitado | aceptada |
| Título de cuidados | 20 en `md:` | 18 | aceptada |
| Consejos | 2 col desde `md:`, 18 px, rounded 4 | iguales a 768 y 1280 | fiel |
| Consejo final | «Consejo de mi taller», icono 16 | «Consejo del taller:», sin icono | aceptada |
| Dark section, radio | 16 | 16 | fiel |
| Etiqueta oscura | «Viaje seguro y sostenible» | «Viaje seguro y cuidado» | aceptada |
| Entradilla oscura | «100 % biodegradable» | «empaqueta con cuidado» | aceptada |
| Tarjeta Entrega en mano | «Sureste de Madrid» + municipios | título «Entrega en mano», titular «A convenir», sin zona | aceptada (P-4) |
| Plazo según modalidad | «estándar o urgente» | «modalidad elegida» | aceptada |
| Pie de envío | «Número de seguimiento…» | «El pedido sale del taller cuando la pieza está lista» | aceptada |
| Fila de devoluciones | «solución inmediata» y dos botones | solo texto | aceptada (D-4, D-6) |
| Pie oscuro | 11 px | 12 px | aceptada |
| Hueco final | 80 más 96 | solo 96 (sin mb-20) | aceptada |

**Seguimiento de design-qa (fuera de este change):**
- El icono de la plancha se reconoce poco (se lee como media cúpula).
- «24-72 h» no dice «laborables».
- El pie del sitio dice «Cuidados y envíos» y la cabecera «Cuidados y tiempos»: unificar en el change 15.
- La fila de devoluciones queda para Ester y el change 14 (puede leerse como recorte de derechos).

## Risks / Trade-offs

1. **Esta propuesta no pudo abrir Stitch ni Figma**: las medidas salen del HTML de la pantalla que se le entregó, copiado arriba. Nadie ha visto la captura del frame al escribirla. La comparación visual de la tarea 5.4 debe hacerse contra el frame real (Stitch o Figma `3:356`) si la sesión de implementación puede abrirlo, y si no, contra este documento, diciéndolo.
2. **`text-label-sm` trae `line-height: 1`** y el frame usa 12px para párrafos de varias líneas. Cada uso lleva su `leading-*`, y **un caso mide** que la altura de cada párrafo de 12px es mayor que su `font-size` (un párrafo pisado no lo ve ninguna puerta de lint). Si `leading-*` no gana al interlineado del token por orden de la hoja, se resuelve en la tarea 0.1 antes de maquetar.
3. **Tres puntos de ruptura (`sm`, `md`, `lg`) en una sola página.** Entre 768 y 1023px la tarjeta de línea aún está apilada con relleno de 32px y consejos a dos columnas: es el rango que más se rompe. El caso de Playwright mide a **390, 800 y 1280**.
4. **~20 iconos con trazos de memoria.** Mitigado: se comprueban mirando la captura; el que no se reconozca se omite.
5. **Datos sin verificar publicados como hechos.** Los plazos y la tarifa se muestran (son el núcleo de «Cuidados y tiempos»). Mitigado: son datos de una línea, toda la tabla está en «Texto pendiente de revisión» y el defecto de P-4 es no publicar lugares. **La PR debe decir que esta página no se publica sin que Ester lea los plazos.**
6. **La página no tiene ningún control**, y la puerta de teclado de los demás changes («el foco recorre botones y enlaces») se queda vacía. Se cambia por la contraria: **ningún elemento de la página es enfocable ni se anuncia como control** (la página es solo lectura). Si más adelante se añade el enlace a la política (change 14), esa tarea cambia el caso.
7. **El texto largo de los consejos en inglés** puede ser más largo que en español y romper la altura de la caja de consejo. Se mide a 1280 y a 800 en los dos idiomas.
8. **La sección oscura es la única de la web con texto sobre `deep-moss` a 12px**: el contraste se calcula con la fórmula de la SC 1.4.3 sobre los colores computados (tarea 5.2); el peor par esperado es `forest-mist/90` sobre la tarjeta, **5,72:1**.

## Migration Plan

Sin datos ni API: solo presentación.

- **Verificación**: `npm run lint`, `npm run lint:tokens`, `npm run test:coverage` (≥80 % por fichero), `npm run build`, `npm run test:ssr`, `npm run test:e2e` y `npm run test:e2e:hydration` (con `build:dev`).
- **Rollback**: revertir el merge. `/cuidados` vuelve a las dos tarjetas en inglés.

## Open Questions

- Los plazos, la tarifa y las modalidades (P-1 a P-3), la entrega en mano (P-4), las devoluciones (P-5) y si existe la línea de alambre (P-6): **los confirma Ester**.
- ¿Modal ahora o página en el change 14? Recomendado: change 14 (D-4).
- ¿Quiere Ester una guía imprimible? Recomendado: change aparte (D-6).
- ¿La banda de tres valores arriba, abajo o con otro texto? Recomendado: arriba (D-2).
