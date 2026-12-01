# Design

## Context

Estado actual: **`/personaliza` no existe.** `app.routes.ts` tiene cinco rutas (`''`, `colecciones`, `cuidados`, `stock`, `contacto`) y un comodín que redirige a la portada, así que hoy `/personaliza` aterriza en la home. `navbar.const.ts` y `footer.const.ts` omiten la ruta a propósito, y `navbar.spec.ts` y `footer.spec.ts` lo afirman. No hay `features/customize/`, ni claves `customize.*`, ni `seo.customize`, y `public/sitemap.xml` tiene cinco URL y ninguna es esta.

Lo que ya existe y se reutiliza:

| Pieza | Dónde | Para qué aquí |
| --- | --- | --- |
| `buildWhatsAppUrl(number, text)` | `features/contact/utils/contact-message.ts` | Misma URL `wa.me`. **Se mueve a `shared/`** (D-2) |
| `requiredTrimmed` | `const` privada de `features/contact/contact.ts` | Descripción de solo espacios. **Se mueve a `shared/`** (D-2) |
| `environment.contact.whatsappNumber` | `environments/` | El número, nunca escrito en la página |
| `app-text-area` | `shared/components/ui/text-area` | Descripción: `rows`, `maxLength`, `error`, `required`, contador |
| `app-button` | `ui/button` | CTA: `size="lg"` = `px-lg py-md` (48/24, justo lo que mide el frame), `fullWidth`, `type="submit"` |
| `app-callout` | `ui/callout` | Aviso de «nada se formaliza sin hablar» |
| `app-chip` (no interactivo) | `ui/chip` | Las dos etiquetas de «Proceso artesanal» |
| `app-radio-group` | `ui/radio-group` | Categoría. **Se extiende** con la variante `card` (D-3) |
| Patrón de envío, panel `aria-live`, frase de datos, `[attr.…]` | `features/contact/` | Se copia el **patrón**, no el código (D-2) |

`app-radio-group` hoy pinta una fila: círculo de 20px (`w-5 h-5`) con `border-[5px]` al marcarse, etiqueta de `text-body-sm` y descripción opcional. Es la fila de ~20px que el roadmap anota como fallo de área táctil (change 15). El frame pide otra cosa: tarjetas completas.

## Goals / Non-Goals

**Goals**
- Una página que deje la categoría y la descripción **escritas en la conversación de WhatsApp de la tienda** y nunca afirme que han llegado.
- Que cada medida salga del HTML del frame, hijo por hijo, traducida a nuestros tokens, y que lo que el frame pide y nuestras reglas prohíben esté listado antes de implementar.
- Un selector de categoría **operable con teclado y táctil**: radios nativos, tarjeta entera como objetivo, estado marcado que no dependa del color.

**Non-Goals**: los de `proposal.md`. En concreto: nada de cuestionario rico, nada de nombre/correo/teléfono, nada de servidor.

## Decisiones

### D-1. El envío es abrir WhatsApp (heredado de `contact-update`, 2026-12-01)

Mismas reglas que contacto, sin reabrirlas: URL `https://wa.me/<número>?text=…` abierta **desde el manejador del envío** con `DOCUMENT.defaultView?.open(url, '_blank', 'noopener,noreferrer')`; `noopener` devuelve siempre `null`, así que la página no sabe si se abrió. Tras el envío, un panel `aria-live="polite"` dice que **se ha intentado** abrir, ofrece el enlace «Abrir WhatsApp de nuevo» con la misma URL y explica que la consulta llega al pulsar enviar allí. El formulario no se vacía. Nada se guarda. **La página no dice nunca «enviado», «recibido», «entregado» ni «iniciado».**

Una consecuencia propia de este frame: su botón dice «Iniciar Diseño» y su aviso «Una vez enviado el formulario, me pondré en contacto contigo». **«Enviado» es falso aquí**: no se envía nada hasta que la persona pulsa enviar en WhatsApp. El aviso se reescribe (texto pendiente, lista abajo). La etiqueta del botón es un imperativo y puede conservarse; lo que no puede es leerse como confirmación.

**Teclado**: el único campo de texto es un `<textarea>`, donde Intro escribe un salto de línea y **no envía**. Por tanto, a diferencia de contacto, aquí «Intro abre WhatsApp» solo vale con el foco en el botón (y Espacio igual). El e2e de la tarea 5.1 lo prueba con Tab hasta el botón y Intro, y comprueba además que Intro en el área de texto **no** abre nada.

### D-2. Qué se comparte con contacto y qué se copia

Duplicación real hoy entre `contact` y esta página, y por tanto candidata:

| Pieza | Líneas | Decisión |
| --- | --- | --- |
| `buildWhatsAppUrl` | 2 | **Extraer** a `src/app/shared/utils/whatsapp/whatsapp-url.ts`, con su test. Es genérica (número + texto) y tendrá un **tercer** consumidor en el change 7 (carrito) |
| `requiredTrimmed` | 3 | **Extraer** a `src/app/shared/validators/required-trimmed.ts`, con test propio. Contacto la declara `const` privada; copiarla es copiar una lección (el `«   »` que abría WhatsApp en blanco) |
| `composeContactMessage` y sus etiquetas | ~20 | **No**: es específica de los cinco campos de contacto. Cada página compone su mensaje |
| Panel «hemos intentado…» (marcado + `draftUrl`) | ~15 en HTML, 3 en TS | **No por ahora**: copiar 15 líneas dos veces cuesta menos que un componente con textos por `input()`. **Cuando llegue el carrito (tercer uso), se extrae** |
| `EMAIL/PHONE_PATTERN`, `CONTACT_MAX_LENGTH` | — | No aplican: aquí no hay correo ni teléfono |

La extracción **pertenece a este change** (sección 1 de `tasks.md`) y no a un precursor: son dos funciones, `contact` solo cambia de import, y sus tests (los de `contact-message.spec.ts` y `contact.spec.ts`) deben estar verdes antes y después de moverlas. Si el usuario prefiere no tocar `features/contact/` en esta PR, la alternativa es copiar ambas piezas y extraer en el change 7; se dice aquí para que se decida, no se ha escogido por él. **Recomendación: extraer ahora**, porque el coste de la copia es la deriva (la primera versión de `buildWhatsAppUrl` sin codificar se reintroduce en silencio).

Dónde viven: `shared/` hoy solo tiene `animations`, `components`, `consts`, `directives` y `models`. Se crean `shared/utils/` y `shared/validators/` (convención nueva, una línea cada una). Los `*.const.ts` siguen en `shared/consts/`.

### D-3. El selector: extender `app-radio-group` con la variante `card`

**No hay primitivo de tarjeta de radio.** Opciones: (a) página con sus propios `<input type="radio">`; (b) primitivo nuevo `app-radio-card`; (c) extender `app-radio-group`. Se elige **(c)**: el grupo ya resuelve `role="radiogroup"`, etiqueta y error asociados (`aria-labelledby`, `aria-describedby`), el `name` determinista entre servidor y cliente (`UiIdService`, D-7 del change 1), y el movimiento con flechas. Un (b) duplicaría todo eso, y (a) lo reescribiría sin los tests. El mandato de `openspec/config.yaml` («reutilizar componentes de `shared` antes de crear nuevos») apunta aquí.

Cambios en el primitivo (spec `ui-primitives`, delta):
- Nueva entrada `variant: 'list' | 'card'` (por defecto `list`: el marcado actual **no cambia**, y un test lo fija).
- Variante `card`: el `<label>` es la tarjeta: `border border-outline` (no `outline-variant`: el borde identifica un control, SC 1.4.11), `rounded` (4px; ver «Radios» abajo), `p-md text-center`, `cursor-pointer`, `transition-all duration-300`. **Hover**: `hover:border-primary`. **Marcada**: `border-primary bg-surface-container-high` más un **segundo trazo** (`ring-1 ring-primary`, que no desplaza el contenido) para que la diferencia no sea solo de tono: `#e7e9df` sobre `#ffffff` es ≈1,2:1 y el borde por sí solo pasa de gris `#757871` a casi negro. El estado se pinta con `peer-checked:`, no con `[class]` dependiente de estado: así el marcado del prerender y el de la hidratación son el mismo (regla de `[class]` frente a `[attr.class]`).
- **El `<input>` sigue siendo `sr-only peer`, no `display:none`**. El frame usa `class="hidden"` en los radios: un `display:none` los saca del orden de tabulación y del árbol de accesibilidad, y el selector quedaría **inoperable con teclado**. Es un defecto del frame que no se copia. El anillo de foco compartido va en la tarjeta con `peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary`.
- **Icono**: `RadioOption` no cambia. El grupo acepta una plantilla proyectada, `<ng-template appRadioCardIcon let-option>…</ng-template>` (se resuelve con `contentChild`), que recibe la opción y se pinta sobre la etiqueta en `<span aria-hidden="true" class="block mb-xs">`. Así la página dibuja sus tres SVG en línea (diamante, reloj, bolsa) y el primitivo **no conoce el dominio ni lleva iconos suyos**. El frame los saca de Material Symbols, que no tenemos: se dibujan como SVG de trazo en línea, decorativos, igual que en contacto.
- **Área táctil**: tarjeta con `p-md` (24px) y icono de 24px + etiqueta de 16/24px: ≈ 24+24+8+24+24 = 104px de alto, muy por encima de los 44px. El ancho en móvil es el de la columna (`grid-cols-1`). Un test mide ≥44px en las dos dimensiones.
- La etiqueta de grupo (`label`) conserva su estilo; el hueco etiqueta→tarjetas del primitivo es 16px (8 de `gap-xs` + 8 de `mb-xs`) y el frame pone 24. Ver la tabla de desviaciones.
- La variante `list` y su fila de 20px **no se tocan**: su arreglo es del change 15.

Orientación: la variante `card` ignora `orientation`; la rejilla (`grid-cols-1 md:grid-cols-3 gap-sm`) la pone la propia variante.

### D-4. Cuestionario corto, con formas que crecen

Se implementa el frame: `category` (cerrado, tres claves, la primera marcada de entrada, así que **no hay error posible** en ese campo) y `description` (`requiredTrimmed` + `maxLength`). Las categorías son una constante `CUSTOMIZE_CATEGORY_KEYS = ['jewellery', 'accessories', 'totes'] as const` y la etiqueta visible sale de `customize.categories.<clave>`, igual que los asuntos de contacto. El compositor recibe un objeto de valores y etiquetas por parámetro, así que añadir un campo es una línea en la constante, otra en el formulario y otra en el borrador. **Decisión abierta 1 de la propuesta.**

Tope de la descripción: **600** (constante `CUSTOMIZE_MAX_LENGTH`). No es un límite documentado de WhatsApp: es prudente para que la URL codificada no se corte (un acento ocupa seis caracteres: 600 acentos ≈ 3.600 caracteres de URL). **Se verifica a mano con WhatsApp real** (tarea 5.4); si corta, se baja.

Errores: igual que contacto, tras el primer intento de envío y corregidos en vivo después (los primitivos no emiten pérdida de foco). Foco al primer campo inválido por su `id` vía `DOCUMENT`.

### D-5. Un `<h1>` propio

Cabecera escrita en la plantilla, como en contacto (D-5 de ese change). `text-h2 tracking-h2 md:text-h1 md:tracking-h1` (el frame solo trae el 48px; la bajada móvil sigue a contacto, change 15 la revisa).

### D-6. La foto

El frame trae una imagen generada alojada en Stitch (un colgante de resina translúcida con escamas doradas y una flor seca, tonos crema y oro). **No se enlaza**: sería una imagen remota. Marcador del repositorio con `NgOptimizedImage`: **`images/home/rc-hero-background.png`** (512×512), que es lo más parecido que hay (**comprobado abriendo el fichero**: un colgante redondo de resina con una margarita seca y borde dorado sobre lino al sol). Aviso: está en la portada, el hero de colecciones y la imagen de compartir (`seo.service.ts`); es un marcador hasta D8. A 4:5 con `object-cover` en una columna de ≈459px de ancho se reescala ≈1,1× (alto ≈574px sobre 512px): aceptable como marcador, no para producción. Alt propio `customize.image_alt`, redactado mirando la imagen.

### D-7. Texto: estructura sí, palabras no

Por la decisión del 2026-11-25, el texto del frame es relleno. Se conservan **la estructura y el orden** (cabecera, paso 01, paso 02, aviso, tarjeta lateral con título, párrafo y dos etiquetas) y se escribe texto en es/en que **no afirme nada que la tienda no haya confirmado**: el frame dice «cada pieza pasa por **48 horas de curado** y un pulido a mano»; ese dato (48 h) **no está confirmado** y contradice nada ni nadie hoy, pero es una afirmación de proceso que la clienta no ha escrito. El párrafo de «Proceso artesanal» se redacta sin cifras y va a la lista de revisión. Las etiquetas «Organic Resin» y «Eco-Conscious» son afirmaciones de producto (¿resina «orgánica»? ¿«eco»?): **«Eco-Conscious» es una afirmación ambiental que no se puede respaldar** y se sustituye por etiquetas descriptivas («Hecho a mano», «Pieza única») pendientes de revisión.

### D-9. Orden en móvil: el formulario primero

En el frame la foto y la tarjeta «Proceso artesanal» van a la izquierda y el formulario a la derecha; apilado en móvil eso dejaba el formulario en y≈966 de 844 de viewport. Ahora el DOM lleva **primero el formulario y después el `<aside>`**, y en `lg:` el aside vuelve a la izquierda con `lg:col-start-1 lg:row-start-1` (el formulario, `lg:col-start-6 lg:row-start-1`): la rejilla 5/7 de escritorio es la misma. Es un orden DOM distinto del visual **solo en escritorio** y es seguro porque el aside no contiene ningún control enfocable (foto, título, párrafo, dos chips no interactivos; un test lo fija): el orden de tabulación coincide con el visual en todos los anchos (SC 2.4.3) y el aside es contenido complementario, que se lee igual de bien después del formulario (SC 1.3.2). En móvil el orden de lectura, de tabulación y visual es el mismo. Si el aside gana un enlace o un botón, esta decisión se revisa. Además: cambiar categoría o descripción retira el panel de «WhatsApp» (su enlace reabre el borrador del último envío) y, al enviar, el panel se trae a la vista con `scrollIntoView({ block: 'nearest', behavior: 'instant' })` sin mover el foco.

### D-8. Navegación, SEO y comprobaciones

- Ruta `personaliza` con `loadComponent`, `pathMatch: 'full'`, `data: { seo: 'customize' }`. `app.routes.server.ts` ya prerenderiza todo (`**`).
- `seo.customize.title` y `.description` en es y en; `<loc>` en `public/sitemap.xml`.
- `nav.customize` y `footer.links.customize`; entradas en `LINKS_NAVBAR` y `LINKS_FOOTER`. Los dos «no enlazar `/personaliza`» de `navbar.spec.ts` y `footer.spec.ts` se **invierten en el mismo commit** (pasan a afirmar que sí está) y se actualizan los comentarios de `navbar.const.ts` y `footer.const.ts`. Orden en el menú: tras `stock`, antes de `contacto`.
- `e2e/routes.ts` gana `{ path: '/personaliza', name: 'personaliza' }`, lo que arrastra la ruta a los e2e de consola y capturas. `scripts/check-ssr.mjs` gana un marcador de i18n de la página (texto de `customize.*` en español, no un dato remoto) **en el mismo commit que la ruta**: lección de contacto y portada, donde `test:ssr` se puso en rojo sin que el servidor fallara.

## Medidas del frame, traducidas

Fuente: pantalla de Stitch `6270a3b39a1e4d75a383352a1674af90`, HTML copiado literalmente. **No se ha abierto Stitch ni Figma en esta sesión**: las cifras son las del HTML con la escala de Tailwind CDN de la pantalla (unidad de 4px; `rounded-lg` = 4px, `rounded-xl` = 8px, `rounded-full` = 12px). Lo calculado a partir de ellas se marca con «≈».

### Radios: el frame engaña

El frame **sobrescribe** los radios. Traducidos a los nuestros (`--radius-lg` 8px, `--radius-xl` 12px, `--radius` 4px, `--radius-field` 2px, `--radius-chip` 12px):

| Frame | Valor real | Nuestra clase |
| --- | --- | --- |
| `rounded-xl` (fotos, tarjeta lateral, tarjeta del formulario) | 8px | **`rounded-lg`** (nuestro `rounded-xl` serían 12px) |
| `rounded-lg` (tarjetas de categoría, área de texto, botón, aviso) | 4px | **`rounded`** (`--radius`); botón y aviso los pintan sus primitivos con `rounded-field` (2px): desviación aceptada |
| `rounded-full` (etiquetas) | 12px, **no es una píldora** | `rounded-chip`, que ya trae `app-chip` |

### Estructura, hijo por hijo

**Puntos de ruptura.** El frame usa solo `lg:` (1024px) para la rejilla de 12 columnas y `md:` (768px) para las tres tarjetas de categoría (`grid-cols-1 md:grid-cols-3`). Entre 768 y 1023px las tarjetas están en fila y las columnas apiladas.

| Bloque | Frame | Aquí |
| --- | --- | --- |
| **`<main>`** | `pt-32 pb-[80px] px-margin-safe max-w-[1200px] mx-auto` | `max-w-content mx-auto px-gutter md:px-margin-safe pb-xl`. Los 128px de arriba **incluyen los 80px de la cabecera fija**, que el layout ya reserva: quedan **48px** (`pt-lg`). `max-w-[1200px]` es un valor arbitrario: `max-w-content`. El 32px lateral del frame se cumple desde `md:`; en móvil 24px (como contacto) |
| **Cabecera** | `mb-[48px] text-center max-w-2xl mx-auto` | `mb-lg text-center max-w-2xl mx-auto` (`max-w-2xl` nativa; ya comprobado en contacto que `max-w-lg` y `max-w-md` no lo son aquí) |
| h1 | `font-headline-xl text-headline-xl text-primary mb-[16px]`: 48px/1,2, tracking −0,02em, **peso 400 y serif en su config obsoleta** | `text-h2 tracking-h2 md:text-h1 md:tracking-h1 text-on-surface mb-sm`. Nunito Sans, peso del token (700). Sin `font-serif` |
| Entradilla | `font-body-lg text-secondary italic` (18px) | `text-body-lg italic text-secondary` (en móvil `text-body-md`, como contacto) |
| **Rejilla** | `grid grid-cols-1 lg:grid-cols-12 gap-gutter` (24px), **sin `items-start`**: las dos columnas se estiran a la altura de la más alta | `grid grid-cols-1 lg:grid-cols-12 gap-gutter`. Se conserva el estirado: la tarjeta del formulario ocupa toda la altura de la fila. Estimación a 1280px (columna izquierda ≈ 459px de ancho → foto ≈ 574px + 24 + tarjeta ≈ 225px, ≈ 820px; contenido del formulario ≈ 730px): sobran ≈ 90px al final del formulario. Se medirá (tarea 5.2). **Ver riesgo 4** |
| Columna izquierda | `lg:col-span-5 space-y-[24px]` | `lg:col-span-5 flex flex-col gap-md` |
| Foto | `aspect-[4/5] bg-surface-container-high overflow-hidden rounded-xl border border-outline-variant`; `<img class="w-full h-full object-cover">` | `aspect-4/5 bg-surface-container-high overflow-hidden rounded-lg border border-outline-variant`; `NgOptimizedImage` con `width`/`height` 512 y `class="size-full object-cover"`. Sin sombra |
| Tarjeta «Proceso artesanal» | `p-[24px] rounded-xl border border-outline-variant bg-surface-container-lowest` | `p-md rounded-lg border border-outline-variant bg-surface-container-lowest` |
| ↳ título | `font-headline-md text-headline-md mb-[8px] text-primary` (24px/1,3) | `<h2>` con `text-h3 text-on-surface mb-xs` (nuestro 24px lleva interlineado 1,4: ≈ 3px más de alto) |
| ↳ párrafo | `text-on-surface-variant font-body-md mb-[16px]` | `text-body-md text-on-surface-variant mb-sm` |
| ↳ etiquetas | `flex gap-2`; cada una `px-3 py-1 bg-surface-variant text-primary text-label-sm rounded-full` | `flex flex-wrap gap-xs` con `app-chip` no interactivo. **Desviación**: el chip trae `px-sm py-chip-y` (16/6 frente a 12/4), mayúsculas y peso 800, y `bg-surface-container-low` en lugar de `surface-variant` |
| Columna derecha | `lg:col-span-7` | `lg:col-span-7` |
| **Tarjeta del formulario** | `form space-y-[48px] bg-surface-container-lowest p-[48px] rounded-xl shadow-[0_12px_32px_rgba(44,53,40,0.05)] border border-outline-variant` | `flex flex-col gap-lg bg-surface-container-lowest p-md md:p-lg rounded-lg border border-outline-variant shadow-ambient`. La sombra del frame es **`0 12px 32px` al 5 %** y es valor arbitrario; `shadow-ambient` es `0 12px 32px` al **4 %**, el mismo rastro. Sin relleno responsivo en el frame: 24px en móvil es nuestro (change 15 lo revisa) |
| Paso 1 | `<section>`; etiqueta `font-label-sm text-label-sm text-secondary uppercase mb-[24px] block` (12px, tracking 0,1em, peso 600); rejilla `grid grid-cols-1 md:grid-cols-3 gap-[16px]` | `app-radio-group variant="card"`; etiqueta del primitivo (`text-label-sm font-semibold tracking-label uppercase text-on-surface-variant`); rejilla `grid-cols-1 md:grid-cols-3 gap-sm`. **Desviación**: etiqueta del primitivo (color y `tracking-label` 0,05em, no 0,1em) y 16px etiqueta→tarjetas en lugar de 24 |
| Tarjeta de categoría | `border border-outline-variant p-[24px] text-center rounded-lg hover:border-primary transition-all duration-300 text-primary`; icono `text-2xl block mb-[8px]`; nombre `font-body-md`; marcada: `border-color #172014`, fondo `#e7e9df` | ver D-3: `border-outline` (el frame usa `outline-variant`, 1,6:1, que no vale para un control), `p-md text-center rounded`, icono `size-6 mb-xs`, nombre `text-body-md`; marcada `border-primary bg-surface-container-high` + `ring-1 ring-primary` |
| Paso 2 | `<section>`; misma etiqueta; `textarea rows="6" w-full … rounded-lg p-[24px] resize-none transition-all duration-300 text-primary focus:ring-2 focus:ring-primary/10 focus:border-primary` | `app-text-area` con `rows=6`, `maxLength=600`, `required`. **Desviaciones**: relleno interno del primitivo (15/11, no 24), borde `outline` (no `outline-variant`), etiqueta del primitivo (`text-deep-moss`, 8px sobre el campo, no 24) y anillo de foco compartido en vez de `ring-primary/10`. **`text-primary` sobre el campo** (`#172014`) pasa a `text-on-surface` por el primitivo: contraste equivalente (≥15:1) |
| Bloque inferior | `pt-[24px] border-t border-outline-variant` | `flex flex-col gap-md border-t border-outline-variant pt-md` |
| Botón | `w-full bg-primary text-on-primary py-[24px] px-[48px] rounded-lg font-label-sm uppercase tracking-widest hover:bg-[#2c3528] transition-colors duration-300 shadow-sm flex justify-center items-center gap-[16px]`; texto + flecha `text-sm` | `app-button` `variant="primary"` `size="lg"` `[fullWidth]="true"` `type="submit"`; flecha como `&rarr;` decorativo con `aria-hidden` en el contenido proyectado. Alto ≈ 24+16+24 = **64px** (la caja de `text-cta` es de 16px); el frame, con `font-label-sm` a 12px de caja, ≈ 60px. No son los «72px» que anotó la exploración previa: **la cuenta no sale** y se medirá en el navegador (tarea 5.2). **Desviaciones**: radio 2px (`rounded-field`) en vez de 4px; reposo `bg-deep-moss` (`#2c3528`) y no `bg-primary` (`#172014`); `tracking-cta` 0,16em y no 0,1em; sin `shadow-sm` |
| Aviso | **debajo** del botón: `mt-[24px] flex items-start gap-[8px] p-[16px] rounded-lg border border-outline-variant/30 bg-surface-container-low`, icono de información y `text-xs text-on-surface-variant leading-relaxed` | **`app-callout` y encima del botón** (spec: aviso antes del botón en el orden del DOM). Sin icono; borde izquierdo de 4px, `text-body-sm` itálica (14px frente a 12px). Se pierde el contorno; ver tabla siguiente |
| Línea de datos y región viva | no existen | bajo el botón: `<div aria-live="polite">` con `<p class="text-label-sm text-secondary">` y, tras enviar, el panel (`border-t border-outline-variant pt-md`, mismo marcado que contacto) |

### Lo que el diseño pide y nuestras reglas prohíben

| En el diseño | Por qué no vale | Traducción |
| --- | --- | --- |
| `shadow-[0_12px_32px_rgba(44,53,40,0.05)]` | valor arbitrario, además **fuera de nuestro rastro** (5 % frente a 4 %) | `shadow-ambient` |
| `hover:bg-[#2c3528]` en el botón | hex entre corchetes | el primitivo ya reposa en `deep-moss` y atenúa con `hover:opacity-90`; el hover del frame (de `primary` a `deep-moss`) no se reproduce, y se anota |
| `shadow-sm` en el botón | sombra del propio Tailwind (`drop-shadow`/`shadow-*` genérica) | se quita |
| `text-primary` sobre campos y títulos | la regla es `text-on-surface` para texto y `text-deep-moss` para etiquetas/títulos de marca; los primitivos ya fijan el suyo | `text-on-surface`; las etiquetas, las del primitivo |
| Radios `class="hidden"` | `display:none` quita el radio del teclado y de los lectores | `sr-only peer` (D-3) |
| `border-outline-variant` (1,6:1) como límite de la tarjeta de categoría y del área de texto | SC 1.4.11 pide 3:1 a un límite de control | `border-outline`; la tarjeta lateral y la de la foto, que no son controles, sí conservan `outline-variant` |
| `focus:ring-2 focus:ring-primary/10` | foco de 10 % de opacidad: casi invisible | anillo compartido (`outline-2 outline-offset-2 outline-primary`) |
| `aspect-[4/5]`, `max-w-[1200px]`, `pb-[80px]`, `gap-[24px]`… | valores arbitrarios | `aspect-4/5` (razón nativa de Tailwind), `max-w-content`, `pb-xl`, `gap-md`/`gap-gutter` |
| `font-headline-xl` serif / `Noto Serif` + `Manrope` en la config | no hay serif; fuente única Nunito Sans (D3) | tokens de la escala |
| `tracking-widest` en el botón | `tracking-widest` nativo; existe `tracking-cta` | el del primitivo |
| Iconos de Material Symbols (`diamond`, `watch`, `shopping_bag`, `arrow_forward`, `info`) | no hay fuente de iconos ni dependencia | tres SVG en línea para las categorías, `&rarr;` para el botón; el icono de información se descarta (el callout lleva su borde) |
| Imagen generada alojada en Stitch | remota | marcador del repositorio (D-6) |
| Barra de navegación, pie, «Mi cuenta» (en inglés en el frame) | no son parte de la página | los del layout |
| «Una vez enviado el formulario…» y «Iniciar Diseño» | «enviado» es falso (D-1) | reescrito |

## Texto pendiente de revisión

Todo texto nuevo de este change **lo ha escrito una máquina**; va a la tabla de `openspec/ROADMAP.md` **al archivar**. Claves (todas en es y en):

| Clave | Notas |
| --- | --- |
| `seo.customize.title` / `.description` | |
| `nav.customize`, `footer.links.customize` | «Personaliza» / «Customise» |
| `customize.title`, `customize.subtitle` | Título «Personaliza tu pieza»; entradilla propia, **no** la del frame («trabajaremos juntas» da por hecho el género de quien lee) |
| `customize.craft.title`, `.body`, `.tags.handmade`, `.tags.unique` | **Sin «48 horas»** ni «eco»: ver D-7 |
| `customize.steps.category`, `customize.steps.description` | «01. Elige una categoría», «02. Cuéntanos lo que necesitas» |
| `customize.categories.jewellery` / `.accessories` / `.totes` | «Accesorios» pendiente de que Ester diga si existe (decisión 2) |
| `customize.description.placeholder`, `.hint`, `customize.errors.descriptionRequired`, `.tooLong` | |
| `customize.legalNotice` | «Tu encargo no queda formalizado hasta que hablemos personalmente y se confirme todo.» (misma idea que `contact.legalNotice`) |
| `customize.form.submit`, `customize.dataNote` | `dataNote`: «Se abre WhatsApp con tu mensaje y esta web no guarda tus datos.» Pendiente además de revisión legal (no hay página de privacidad: change 14) |
| `customize.sent.body`, `customize.sent.again`, `customize.newTab` | «Hemos intentado abrir WhatsApp… tu consulta llega cuando pulses enviar allí» |
| `customize.draft.greeting`, `.category`, `.description` | Borrador de WhatsApp en el idioma activo |
| `customize.image_alt` | Alt de `rc-hero-background.png`, **redactado mirando el fichero**; cambiará con la foto real (D8) |

## Riesgos / Trade-offs

1. **Cuestionario más pobre que el del roadmap.** El frame elegido tiene dos pasos y el roadmap enumera seis campos. Si el usuario quería el rico, este change no lo da. Mitigado por la decisión 1 y por una estructura que crece, pero es el mayor riesgo de expectativa.
2. **Tocar un primitivo con consumidores.** `app-radio-group` aún no lo usa ninguna página (`grep` solo lo encuentra en el propio primitivo, su spec y su `.const.ts`), así que el radio de explosión es solo su spec. Riesgo bajo; un test fija que la variante `list` no cambia.
3. **Sin registro de consultas.** Igual que contacto: si la persona no pulsa enviar en WhatsApp, Ester no se entera. Aceptado en `contact-update`.
4. **Altura estirada del formulario.** Al no llevar `items-start`, el frame estira la tarjeta del formulario hasta la altura de la columna izquierda (foto 4:5 + tarjeta), así que queda aire vacío al final del formulario en escritorio. Es lo que dibuja el frame; se implementa tal cual y se mide. Si se ve mal, `items-start` es una clase.
5. **Marcador de foto compartido** con la portada y colecciones: la misma imagen en tres páginas se nota. Hasta D8.
6. **Contraste del estado marcado**: el fondo `surface-container-high` sobre blanco es muy tenue (≈1,2:1); la distinción real la hacen el borde oscuro y el anillo. Se mide (tarea 5.2) y, si no basta, se añade una marca de verificación SVG en la esquina.
7. **Dos fuentes de verdad para `/personaliza` en el roadmap**: la fila 8 cita tres frames y la propuesta solo implementa uno. Se anota arriba (decisión 1).
8. **Conflictos de fusión**: `app.routes.ts`, `public/i18n/*.json`, `public/sitemap.xml`. Bloques distintos; mergear una rama antes que otra. `ROADMAP.md` se actualiza al archivar.
9. **Figma no consultado.** `ship-change.md` pide leer los frames de Figma con `get_design_context`; esta propuesta se redactó solo desde el HTML de Stitch, que el usuario eligió como fuente. Si hay cuota, contrastar `3:1651` antes de aprobar.
