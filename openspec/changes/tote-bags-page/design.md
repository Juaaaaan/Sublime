# Design

## Context

Fuente: la pantalla de Stitch `21872b191e3e4c0cad57ca86ecc11197` (HTML y `tailwind.config` leídos verbatim; no se abre Stitch ni Figma). **El texto es relleno de la IA** (ROADMAP, 2026-11-25): se implementa la estructura, no las palabras. La configuración del frame es la **obsoleta con serif**: se ignoran Noto Serif y Manrope, y los nombres `font-headline-xl`, `font-body-lg`... se traducen a la escala tipográfica de `src/tailwind.css`.

Estado del código (rama `develop`, `d7be970`):

- No hay nada de tote bags salvo la tarjeta «Tote bags ilustradas» de la portada (`botanical-elements.const.ts`, `route: null`, `linkKey: null`) y las opciones de asunto de `/contacto`.
- `ProductsService` solo consulta `products` activos y `stock_items` disponibles. **No hay consulta por categoría.**
- Rutas: `app.routes.ts` con `data: { seo: '<clave>' }` y `SeoService` leyendo `seo.<clave>.title|description` de Transloco; `e2e/routes.ts` lista las rutas que recorren las puertas de navegador.

## Las medidas del frame

Tailwind del frame = CDN con escala por defecto (unidad de 4px) y radios sobrescritos: `lg` = 4px, `xl` = 8px, **`full` = 12px**. Nuestro `rounded-lg` es 8px: **no se copia la clase, se copia la medida**.

### Estructura y espaciado reales del frame (hijo por hijo)

`<main class="max-w-container-max mx-auto px-margin-safe md:px-gutter pb-section-gap">`

| Nodo | Clases del frame | Medida | Traducción |
| --- | --- | --- | --- |
| `main` | `max-w-container-max` (1200) `mx-auto` `px-margin-safe` (32) `md:px-gutter` (24) `pb-section-gap` (80) | 1200 de caja con **box-sizing de borde**: a 1280px el contenido mide **1152** (padding 24) y por debajo de `md` hay 32 de margen | `mx-auto max-w-content px-margin-safe md:px-gutter pb-section-gap`. **Difiere de la portada** (`px-margin-safe` fijo, 1136 de contenido) y se respeta el frame |
| Cabecera `section` | `py-16 md:py-24 text-center` | 64 de relleno vertical, **96 desde `md`** | `py-16 md:py-24 text-center` |
| `h1` | `font-headline-xl text-headline-xl text-primary-container mb-6` | 48px/1,2, color `#2c3528`, **24 hasta el párrafo** | `text-h1 tracking-h1 text-deep-moss mb-6` (`text-primary-container` es **fondo oscuro** en nuestro sistema: no se usa como texto; el alias de marca es `deep-moss`, mismo `#2c3528`) |
| Párrafo | `font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto` | 18px, `#444841`, **ancho máximo 672px**, centrado | `text-body-lg text-on-surface-variant mx-auto` + ancho 672. **`max-w-2xl` no se puede dar por bueno**: `max-w-*` resuelve antes contra `--spacing-*` que contra `--container-*` (lo documenta `tailwind.css`). 672px ya existe como `--container-modal-lg` (`max-w-modal-lg`), pero el nombre miente. Tarea 1.1 compila y mide; si no sale 672, se añade `--container-lead-xl` (42rem) **con su comentario**. Es el único token posible de este change |
| Sección de rejilla | `mb-section-gap` | **80 de margen inferior** (se suma al `pb-section-gap` del `main`: la separación con el pie es 80 + 80 = 160; **se replica**, es lo que dibuja el frame) | `mb-section-gap` |
| Fila de título | `flex items-baseline justify-between mb-8` | alineada por la **línea base**, 32 hasta la rejilla | `flex items-baseline justify-between mb-8` |
| `h2` | `font-headline-lg text-headline-lg text-primary-container` | 32px | `text-h2 tracking-h2 text-deep-moss` (variante móvil `text-h2-mobile` por debajo de `md`) |
| Enlace «Ver todas» | `font-label-md text-label-md text-secondary hover:text-primary-container ... gap-1`, `href="#"`, icono `arrow_right_alt` de 16px | 14px, `#54634c` (6,43:1 sobre blanco) | **No se implementa** (D-6) |
| Rejilla | `grid grid-cols-1 md:grid-cols-3 gap-6` | 3 columnas desde `md`, **gap 24**. A 1280px: (1152 − 48) / 3 = **368 por columna** | `grid grid-cols-1 gap-md md:grid-cols-3` |
| Tarjeta | `group cursor-pointer flex flex-col justify-between bg-surface-container-lowest border border-stone-200/40 rounded-lg p-3 transition-all duration-300 hover:shadow-sm` | 368 de ancho; **12 de relleno** interior; radio **4px**; borde 1px; `justify-between` reparte la altura si una celda es más alta (en rejilla las tarjetas de una fila se estiran) | `flex flex-col justify-between rounded-lg bg-surface-container-lowest border border-outline-variant/40 p-3`. Ver «Desviaciones» |
| Contenedor de foto | `relative w-full aspect-square bg-surface-container-low rounded-lg overflow-hidden mb-4` | **344 × 344** (368 − 24), fondo `#f3f5eb`, radio 4, **16 hasta el texto** | `relative aspect-square overflow-hidden rounded-md bg-surface-container-low mb-4`; el radio del frame es 4px y no existe `rounded-sm` de 4px (`--radius` = 4px, clase `rounded`): se usa `rounded` |
| `img` | `w-full h-full object-cover transition-transform duration-700 group-hover:scale-105` | cubre el cuadrado; zoom 1,05 en 700ms | `NgOptimizedImage` con `fill`, `object-cover`. **Zoom: no se implementa** (D-5) |
| Insignia (contenedor) | `absolute top-4 left-4` | **16 desde arriba y desde la izquierda de la foto** | `absolute left-4 top-4` |
| Insignia | `bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-3 py-1 rounded-full` | 12px, relleno **12 × 4**, altura ≈ 20, radio 12 (con 20 de alto es una píldora) | ver D-4 |
| Fila de texto | `flex justify-between items-start` | nombre/descripción a la izquierda, precio a la derecha, **alineados arriba** (no por la base: lo contrario que «Latest Release», que usa `items-baseline`) | `flex items-start justify-between` (sin `gap` en el frame: ver «Desviaciones») |
| `h3` | `font-body-lg text-body-lg text-on-surface font-semibold mb-1` | **18px / 600**, `#191d17`, 4 hasta la descripción. Es `h3` con tamaño de cuerpo, no `text-h3` (24px) | `text-body-lg font-semibold text-on-surface mb-1` |
| Descripción | `font-body-md text-body-md text-on-surface-variant` | 16px, `#444841` (9,34:1) | `text-body-md text-on-surface-variant` |
| Precio | `font-label-md text-label-md text-primary-container font-semibold` | 14px/600, `#2c3528` (12,75:1) | `text-label-md font-semibold text-deep-moss` |

Escala usada, sin valores arbitrarios: `py-16`, `py-24`, `p-3`, `px-3`, `py-1`, `top-4`, `left-4`, `mb-4`, `mb-6`, `mb-8` son utilidades numéricas de la unidad base de Tailwind (la portada ya usa `py-16`, `left-3 top-3`); `gap-md`, `px-margin-safe`, `px-gutter`, `pb-section-gap` y `mb-section-gap` son tokens nombrados.

### Desviaciones del frame, decididas aquí

| En el frame | Se hace | Por qué |
| --- | --- | --- |
| `border-stone-200/40`, color genérico de Tailwind | `border-outline-variant/40` | Los colores genéricos están prohibidos. `outline-variant` es decorativo (1,7:1) y aquí solo delimita una tarjeta blanca sobre blanco, no un control. Con 40 % queda más suave que sólido y algo más oscuro que el stone original; la tarea 3.2 lo mide en captura |
| `group cursor-pointer` + `hover:shadow-sm` + zoom de foto | Sin ninguno | La tarjeta **no hace nada** al pulsarla (D-5): un cursor de enlace, una sombra y un zoom prometen una acción que no existe. Además `shadow-sm` es sombra pesada para nuestras reglas |
| `duration-700` del zoom | Se omite el zoom. Si D-5 se resuelve a favor de tarjetas accionables y el zoom vuelve: `motion-safe:` y `duration-500` (el que ya usa `product-card`) | Nuestro mínimo es `duration-300`: 700 **no lo infringe** (es más lento, no más rápido), pero 700ms es mucho para un gesto decorativo y debe respetar `prefers-reduced-motion` (WCAG 2.3.3). `motion-safe:` lo garantiza |
| Insignia `rounded-full` (12px en el frame) | `rounded-chip` (12px) | `rounded-full` aquí es 9999px; con 20px de alto se ven igual, pero el valor coherente es el token del frame |
| Sin separación entre el bloque de texto y el precio | `gap-sm` (16) entre ambos | Con nombres largos («Estampado DTF tipográfico y llama») el texto se pega al precio. Es una desviación defendida, no del frame |
| Icono `arrow_right_alt` de Material Symbols | No aplica | El enlace no se implementa; no hay fuente de iconos |
| `font-headline-xl`… (familia con serif) | Escala Nunito Sans de `tailwind.css` | D3 |

## Goals / Non-Goals

**Goals**

- Una página que presente las tote bags con la estructura del frame y sin afirmar nada que Ester no haya confirmado.
- Que sustituir los marcadores por el catálogo real (D6) sea cambiar una fuente de datos, no la página.
- Que la página pase las mismas puertas que la portada: layout medido, contraste calculado, teclado, SSR e hidratación.

**Non-Goals de diseño**

- No se modifica `ProductsService` ni el esquema (change 4).
- No se generaliza la tarjeta para joyería (change 5); se deja anotada la candidata a primitivo.
- No se añade librería de iconos.

## Decisions

### D-1. Los datos: constante tipada ahora, tabla `products` después (recomendación)

**Comprobado en solo lectura** contra el proyecto Supabase «Sublime» (`SELECT` únicamente; ninguna escritura): `categories` tiene cinco filas —`pendientes`, `colgantes`, `pulseras`, `anillos`, `llaveros`— y **ninguna de tote bags**. `products` tiene **cinco filas**, una por categoría, de relleno (`Llavero Petal Garden`, `Pendientes Botanical Drops`, `Colgante Nebula Drift`, `Pulsera Copper Current`, `Anillo Geometric Clarity`), de 18 a 82 €. No hay ninguna tote bag y la tabla **no tiene columna de insignia** ni de material.

Opciones:

| | Constante tipada | Tabla `products` |
| --- | --- | --- |
| Depende de D6 | No (marcadores) | Sí: hay que insertar productos reales o inventados en una base compartida |
| Depende del change 4 | No | **Sí**: categoría nueva, insignia, y la causa de las URL firmadas rotas (D-4 de `home-redesign`) |
| Riesgo | Se queda como deuda si nadie la cambia | Mezclar 11 filas de relleno con el catálogo real de joyería y que salgan en `/stock` y en «Latest Release» (`getFeaturedProducts` no filtra por categoría) |
| Reversible | Sí, borrando un fichero | Solo con un `DELETE` |

**Recomendación: constante tipada con `TODO(D6)` en este change; la migración a la tabla es un cambio posterior que depende del 4.** La razón decisiva es la última fila: insertar tote bags de relleno en `products` las **publicaría en la portada** (`getFeaturedProducts` ordena por fecha sin mirar categoría).

La forma de los datos imita a `Product` (`id`, `name`, `description`, `price` numérico, insignia opcional, imagen opcional), de modo que pasar a la tabla sea cambiar de dónde vienen, no cómo se pintan. La constante vive en `features/tote-bags/consts/tote-bags.const.ts`; **sus nombres, descripciones, precios e insignias son datos de producto, no UI**, así que no pasan por Transloco ni se duplican en es/en (igual que `product.name` en la portada). **Lo que sí se traduce** es todo el texto de la página y las insignias, que son etiquetas y no nombres propios (D-4).

**SQL propuesto para cuando se cierre D6 (solo como texto; no se aplica, y lo ejecuta el change 4):**

```sql
-- 1. La categoría que falta.
insert into categories (name, slug) values ('Tote bags', 'tote-bags');

-- 2. Las piezas, cuando Ester confirme catálogo, precios y descripciones.
--    Plantilla: una fila por bolsa. Los valores de abajo son EJEMPLO, no catálogo.
insert into products (name, slug, description, price, category_id, is_active)
select 'NOMBRE', 'nombre', 'DESCRIPCION', 13.95, c.id, true
from categories c where c.slug = 'tote-bags';

-- 3. Si se quiere conservar la insignia como dato, columna nueva (decisión del change 4).
alter table products add column badge text;

-- 4. Para que `getFeaturedProducts` no publique tote bags en «Latest Release», el filtro
--    pertenece al servicio (`.neq('category.slug', 'tote-bags')`) y no al SQL.
```

Y la consulta nueva del servicio sería `getProductsByCategory('tote-bags')` sobre la misma `PRODUCT_QUERY` (misma forma, misma normalización).

### D-2. Tarjeta: `app-product-card` no sirve; se crea `app-tote-bag-card` presentacional

Se ha leído `shared/components/product-card/` y la tarjeta inline de `FeaturedProducts` («Latest Release»). **Por qué `app-product-card` no vale**, con las diferencias exactas:

| | `app-product-card` | Tarjeta del frame |
| --- | --- | --- |
| Contenedor | `<article>` **sin fondo, sin borde, sin relleno** | `bg-surface-container-lowest`, borde, **`p-3`**, `rounded-lg`, `justify-between` |
| Foto | `aspect-4/5`, fondo `surface-container` | **`aspect-square`**, `surface-container-low`, con radio propio |
| Foto en SSR | `isBrowser()`: **no emite `<img>` en el servidor** | Debe prerrenderizar |
| Insignia | `NEW` (arriba a la derecha) y estado de stock (arriba a la izquierda), **ambas con texto en español escrito a mano** («Disponible», «Reservado», «NEW») | Una insignia arriba a la izquierda **con texto dinámico** |
| Nombre | `<h4 class="text-h3">` (24px) y encabezado nivel 4 | `<h3>` de 18px/600 |
| Descripción | **No la pinta** (pinta el nombre de la colección) | Descripción de 16px |
| Precio | Debajo, a la izquierda, junto a los puntos de galería | **A la derecha del nombre**, alineado arriba |
| Cadenas | «Sin imagen» y «AÑADIR AL CARRITO» **escritas a mano** (viola «sin texto de UI en el componente») | Todo por Transloco |
| Dependencias | Inyecta `ProductsService`; espera `Product` con `images[]` y `category` | Datos de una constante |
| Interacción | `cursor-pointer` + zoom + botón de añadir | Ninguna (D-5) |

Son **ocho** diferencias estructurales; adaptarla exigiría desactivar casi todo lo suyo por `input()` y mezclaría dos responsabilidades (la misma razón por la que `home-redesign` D-2 no generalizó `ProductCard`).

**Tampoco vale `FeaturedProducts` tal cual**: su tarjeta es la más parecida (blanca, foto cuadrada, insignia arriba a la izquierda, nombre y precio en fila) pero **sin relleno ni borde propios**, el precio está **alineado por la línea base** y el nombre es `text-h3` de 24px, y además está **dentro de un componente que carga datos**. Se deja `FeaturedProducts` intacto.

**Decisión**: componente presentacional `app-tote-bag-card` en `features/tote-bags/components/tote-bag-card/`, con `input.required<ToteBag>()`, `OnPush`, sin servicios, con el recuadro «foto próxima» propio y todas las cadenas por Transloco (pipe en su plantilla). **Seguimiento (fuera de este change)**: con esta, la de «Latest Release» y la futura de `/joyeria` habría **tres copias** de la misma tarjeta; cuando el change 5 llegue conviene extraerla a `shared/components/ui/` con la forma del frame. Este change no lo hace por la regla «un componente base por change» y porque el 5 corre en paralelo y tocaría los mismos ficheros.

### D-3. Fotos: el hueco, no una imagen falsa

Las URL de imagen de Stitch no son nuestras y la propia pantalla solo tiene fotos generadas de cuatro bolsas (LAS MALAS VIBRAS, MORE AMOR, PICANTE y LOVE). **D8: marcadores con `NgOptimizedImage`.** Lo que se propone: el campo `image` de la constante es **opcional** (`{ src, width, height, alt }`); sin él, la tarjeta pinta el cuadrado `bg-surface-container-low` con el texto «Foto próxima», igual que `FeaturedProducts` hace con `latest.image_missing`. Cuando haya foto real se añade el fichero bajo `public/images/tote-bags/` y se rellena `image`.

Se descarta poner una foto genérica de bolsa: tras el fallo de `hero.tote_image_alt` (texto alternativo de una foto que no era una tote bag) y el de la foto de picsum, **una imagen que no es de la pieza es una afirmación falsa**. Es una desviación consciente de la letra de D8 («marcadores con `NgOptimizedImage`»): el marcador es un recuadro y `NgOptimizedImage` entra con la primera foto real. Se puede revertir si se prefiere un `.png` neutro.

### D-4. Insignias: etiqueta traducida, color del frame, texto con más contraste

«DTF Premium», «Best Seller» y «Edición Especial» son afirmaciones comerciales sin dato detrás (¿qué hace «Premium» a un DTF?; «Best Seller» exige ventas). Como son relleno, la constante tiene `badge?: ToteBagBadge` con tres claves (`dtf`, `bestSeller`, `special`) cuyas etiquetas se traducen, y **cuatro de las once bolsas del marcador no llevan insignia** para ejercitar el caso «sin insignia» (el frame las pone en las 11). La tabla de texto pendiente las lista.

**Contraste (SC 1.4.3), calculado**:

| Combinación | Ratio |
| --- | --- |
| `on-secondary-container` `#586750` sobre `secondary-container` `#d4e5c8` (**el frame**) | **4,56:1**: pasa AA por 0,06 en texto de 12px, sin margen |
| `on-surface-variant` `#444841` sobre `#d4e5c8` (**lo que ya usa `app-badge variant="secondary"`**) | **7,04:1** |
| `deep-moss` `#2c3528` sobre `#d4e5c8` | 9,62:1 |

**Decisión**: fondo `bg-secondary-container` (el del frame) y texto `text-on-surface-variant`, que es lo que el primitivo `Badge` ya usa; **no** `text-on-secondary-container`. `app-badge` **no** se reutiliza tal cual porque su relleno es `px-sm py-xs` (16 × 8, 28px de alto) y el frame pide `px-3 py-1` (12 × 4, 20px): son 8px de diferencia en una pieza de 20, visible. Tampoco `app-chip` (otro color, otro peso). Se pinta como `<span>` dentro de la tarjeta con las clases del frame; si la desviación de tamaño no importa a quien revise, se cambia a `<app-badge variant="secondary">` y se borra una línea. El texto va en la tipografía de etiqueta del frame: `text-label-sm font-semibold`; **si va en mayúsculas es una pregunta abierta**: nuestra convención de `label-sm` es `uppercase tracking-label`, pero el HTML del frame no lo pone en ninguna clase. Se propone **seguir el HTML del frame (sin mayúsculas)** y comprobarlo en captura.

### D-5. Qué hace pulsar una tarjeta: nada, de momento (pregunta abierta)

El frame pone `cursor-pointer` y `hover:shadow-sm` pero **ningún enlace, botón ni destino**: la tarjeta parece accionable y no hace nada. Opciones: **(a)** nada, como contenido estático; **(b)** «Consultar» abre WhatsApp con el nombre de la bolsa (el mismo mecanismo que `/contacto`); **(c)** «Añadir a la cesta» cuando exista el change 7. **Recomendación: (a) ahora**, porque (b) y (c) son una decisión de producto —¿se vende por encargo, por unidades?— y D6 no la ha tomado, y el spec lo fija («las tarjetas no entran en el orden de tabulación»). Una superficie que parece pulsable y no lo es es justo el defecto que `home-redesign` arregló en la portada; no se reintroduce. Si Ester elige (b) o (c), la tarjeta gana un `output()` y un botón real, no un `cursor-pointer` en el `<article>`.

### D-6. Cabecera de sección y enlace «Ver todas»

- **«Stock Disponible» no se usa.** En esta tienda «stock» significa pieza única lista para enviar (`/stock`); las tote bags son una línea con **11 diseños de relleno** y nadie ha dicho que haya existencias. El título propuesto es «Nuestras tote bags» / «Our tote bags» (texto pendiente). Sigue siendo un `<h2>`.
- **«Ver todas»** (`href="#"`, enlace muerto) **no se implementa**: ya se está en «todas», no hay otra página que listar y un `#` que no lleva a ningún sitio es un enlace roto para un lector de pantalla. Se anota para que no reaparezca por fidelidad al frame.

### D-7. Cabecera de la página: un `<h1>`, y el párrafo sin promesas

El párrafo del frame afirma **material** («algodón 100% natural de alta resistencia»), **técnica** («DTF de máxima resolución», «tintas de alta calidad») y **durabilidad** («colores vivos y lavables que resisten el uso diario sin perder su suavidad»). Son afirmaciones de producto y de garantía que nadie ha confirmado, y en `/cuidados` (change 9) existen las instrucciones reales de lavado. Se propone un párrafo **más corto y sin garantías** («Bolsas de algodón con estampado DTF…»), pendiente de revisión, y se registra la contradicción «orgánico / natural / sin calificar» del frame para que Ester decida. Las descripciones de tarjeta del marcador **no repiten «100% algodón orgánico»**: cada una dice el diseño y la técnica.

### D-8. Puntos de entrada

Al existir la página, dejan de aplicarse las razones por las que no se enlazaba (D-3 de `home-redesign`, `navbar.const.ts`): se añade `{ labelKey: 'nav.totes', route: '/tote-bags' }` a `LINKS_NAVBAR` y la tarjeta de tote de la portada pasa a `route: '/tote-bags'` con su clave de enlace. **Esto toca ficheros compartidos** (`navbar.const.ts`, `botanical-elements.const.ts`, `es.json`, `en.json`) y sus tests; por eso va en **una sección propia** de `tasks.md` y **no en paralelo** con otros changes que editen i18n (regla de `ship-change`). Si el change 5 llega antes y reorganiza `LINKS_NAVBAR`, se resuelve en la fusión. El pie (`footer.html`) lista las secciones sin página en un comentario; se actualiza el comentario, no el pie.

### D-9. Render, SEO y rutas

`app.routes.server.ts` ya prerrenderiza `**`: no hay nada que tocar. `SeoService` lee la clave de `data.seo`; se usa **`toteBags`** (claves `seo.toteBags.title` y `seo.toteBags.description` en es y en). Sin acceso a navegador en la página: todo es estático, de modo que no hay riesgo de hidratación salvo que se use `[class]` con estado que difiera entre servidor y cliente; **no lo hay** (variantes estáticas). La insignia y el precio no dependen del idioma de manera que cambie el marcado del servidor, salvo el **texto** de la insignia, que no afecta a clases.

## Risks / Trade-offs

- **Marcadores que parecen catálogo.** 11 nombres con precio en una página pública se leen como oferta. Mitigación: nombres descriptivos propios en lugar de los del frame (que pueden ser obras o marcas ajenas), precios del frame marcados `TODO(D6)`, y la posibilidad de **dejar para el final de la implementación los enlaces de navegación y portada** (D-8), de modo que la página exista pero no se anuncie hasta cerrar D6.
- **Harry Potter es una marca registrada**: un estampado con esa obra a la venta es un riesgo de derechos que no es nuestro decidir. Queda anotado y fuera del marcador.
- **Precio 13.95 € con coma**: `currency` con `'es'` **requiere que el locale `es` esté registrado**; ya lo está (lo usa `product-card`). Se comprueba también con el idioma de la interfaz en `en`: el formato es español **siempre**, como el resto de precios del sitio.
- **Tarjeta duplicada (tercera copia).** Aceptado y anotado (D-2).
- **`max-w-2xl`** podría compilar a otra cosa (D-2 de medidas). Se mide antes de dar nada por bueno.
- **El frame mide 6636px de alto** según el listado de Stitch y el HTML solo tiene cabecera y rejilla: el resto del alto son las secciones vacías comentadas. No se infiere contenido de ahí.

## Migration Plan

Aditivo. Sin migración de datos. Revertir = quitar la ruta, el enlace de navegación y el enlace de la portada. La migración posterior a `products` (D-1) es otro change.

## Open Questions

1. **D6**: catálogo, precios, insignias y fotos reales. ¿Hay realmente 11 bolsas?
2. **Datos**: constante ahora (recomendado) o tabla `products` esperando al change 4.
3. **Pulsar una tarjeta**: nada (recomendado), WhatsApp o carrito.
4. **Nombres con marcas ajenas** (Harry Potter): ¿se venden? Fuera del marcador por defecto.
5. **Material**: «orgánico», «natural» o sin calificar.
6. **Enlazar desde la navegación y la portada ya**, o dejar los enlaces para cuando D6 esté cerrada.
7. **Mayúsculas en la insignia** y **`rounded` / `px-3` exactos**: se confirman en captura.
8. **Foto neutra** frente a recuadro «foto próxima» (D-3).

### Respuestas del usuario (2026-12-01, cierre de la tarea 0.1)

| # | Pregunta | Respuesta |
| --- | --- | --- |
| 1 | D6 / catálogo | Marcadores en la constante `TOTE_BAGS` (11 entradas, marcadas `TODO(D6)`; los precios del frame solo como marcador; recuadro «Foto próxima»). Sin tabla `products` todavía (change 4). **D6 sigue abierta**: el contenido es marcador. |
| 2 | Origen de los datos | Constante ahora (D-1). |
| 3 | Pulsar una tarjeta | No hace nada: tarjeta informativa, sin foco de teclado (D-5). |
| 4 | Nombres con marcas ajenas | **Fuera**. Nombres genéricos de marcador; no se copian los del frame. |
| 5 | Material | Sin calificar: «algodón», sin «orgánico» ni «natural» (D-7). |
| 6 | Cuándo enlazar | **Ya**: `nav.totes` en `LINKS_NAVBAR` y la tarjeta de tote de la portada enlazan a `/tote-bags` (sección 3). |
| 7 | Mayúsculas de la insignia y `rounded` / `px-3` | Se sigue la recomendación: HTML del frame (sin mayúsculas); se confirma en captura (4.4). |
| 8 | Foto neutra o recuadro | Se sigue la recomendación: recuadro «Foto próxima» (D-3). |

### Resultado de la captura a 1280px (tarea 4.4, 2026-12-01)

Captura de `/tote-bags` en es y comparación con las notas del frame (sin acceso a Stitch). Medidas: `e2e/layout.spec.ts` (50 filas a 1280px, 4 a 390px). Contraste: `e2e/contrast.spec.ts`.

| # | En el frame / design.md | Hay | Veredicto |
| --- | --- | --- | --- |
| 1 | Foto 344 × 344 | **342 × 342** | Error de la tabla: olvidaba el borde de 1px (368 − 2 − 24). El frame, con el mismo `border-box`, también da 342. Sin cambio |
| 2 | Insignia «altura ≈ 20» | **24** | Estimación de la tabla: es un `<span>` en línea como en el frame (contenido de fuente 16 + 8 de relleno). Sin cambio |
| 3 | Radio de la tarjeta 4px (`lg` del frame) | **8px** (`rounded-lg` del sistema) | Desviación aceptada: las tarjetas de producto son 8px en `design-system.md`. La foto sí lleva 4px (`rounded`) |
| 4 | Borde `stone-200/40` | `outline-variant/40`: 1,22:1 sobre blanco | Decorativo, no es un control (SC 1.4.11 no aplica); la tarjeta no contiene controles (comprobado) |
| 5 | Texto de insignia `on-secondary-container` (4,56:1) | `on-surface-variant`: **7,04:1** medido | Según D-4 |

**Pregunta 7 (mayúsculas, `rounded`, `px-3`)**: la insignia queda **sin mayúsculas** (como el HTML del frame; medido `text-transform: none`, 12px/600, relleno 12 × 4, radio 12). En captura se lee bien y es coherente con el resto de etiquetas de la tarjeta. `rounded` (4px) en la foto y `px-3` quedan como están.
**Pregunta 8 (foto neutra o recuadro)**: se mantiene el recuadro «Foto próxima»: en captura es claramente un hueco (`#f3f5eb`, 8,48:1 de texto) y no parece una pieza sin foto por error; una foto genérica sería una afirmación falsa (D-3).

**Medida de la tarea 1.1**: `max-w-2xl` compila a `max-width: var(--container-2xl)` y `--container-2xl` es `42rem` (= 672px) en el tema por defecto de Tailwind 4.2.4 (`node_modules/tailwindcss/theme.css:340`); `src/tailwind.css` no declara `--spacing-2xl`, así que no hay sombra. **No hace falta token nuevo**: se usa `max-w-2xl`.

## Texto pendiente de revisión (todo texto nuevo)

Cadenas que entrarán en la tabla «Texto de marca escrito por máquina» de `openspec/ROADMAP.md` al implementar (esta propuesta no edita el roadmap). Claves es/en con paridad:

| Clave | es | en | Origen |
| --- | --- | --- | --- |
| `nav.totes` | Tote bags | Tote bags | Etiqueta de navegación (ya existe `elements.filters.totes` con el mismo texto) |
| `seo.toteBags.title` | Tote bags \| Sublime | Tote bags \| Sublime | Escrita |
| `seo.toteBags.description` | Tote bags de algodón con estampado DTF de Sublime. | Cotton tote bags with Sublime's DTF print. | Escrita; sin garantías |
| `totes.title` | Tote bags | Tote bags | Frame (`h1`) |
| `totes.intro` | Bolsas de algodón con estampado DTF, ilustradas y hechas por Sublime. | Cotton bags with a DTF print, illustrated and made by Sublime. | **Sustituye** al párrafo del frame (D-7) |
| `totes.catalogue.title` | Nuestras tote bags | Our tote bags | **Sustituye** a «Stock Disponible» (D-6) |
| `totes.image_missing` | Foto próxima | Photo coming soon | Escrita (D-3) |
| `totes.badges.dtf` | Estampado DTF | DTF print | Sustituye a «DTF Premium» |
| `totes.badges.best_seller` | Más vendida | Best seller | Frame; **sin dato que la respalde** |
| `totes.badges.special` | Edición especial | Special edition | Frame |
| `totes.image_alt` (con nombre) | Tote bag «{{name}}» | Tote bag "{{name}}" | Alt solo cuando exista foto |
| `elements.cards.totes.link` | Ver las tote bags | See the tote bags | Escrita: enlace de la tarjeta de portada (hoy `linkKey: null`) |

Datos de producto del marcador (**no son claves de i18n**, viven en la constante): nombres, descripciones y precios. Los precios del frame (9,95 a 15,95 €) se conservan **como marcador marcado `TODO(D6)`**; los nombres del frame no se copian (ver riesgos).
