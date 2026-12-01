# Design

## Context

Estado actual: **`/talleres` no existe.** `app.routes.ts` tiene cinco rutas (`''`, `colecciones`, `cuidados`, `stock`, `contacto`) y un comodín que manda lo demás a la portada. La navegación (`navbar.const.ts`) y el pie (`footer.const.ts`) dicen en sus comentarios que Talleres «llega con el change 12» y que hasta entonces enlazarlo sería «mandar a la portada por el comodín». `/contacto` ya ofrece «Talleres» como asunto. La portada tiene una banda «En el taller» (`workshop.*`) cuyos CTA van a `/contacto` y `/stock` por la misma razón.

Qué hay para reutilizar, tras `ui-primitives-sublime` y `contact-update`:

| Pieza | Para qué sirve aquí |
| --- | --- |
| `app-input` (`type` admite `text`, `email`, `number`…, con `error`, `hint`, `required`) | nombre, correo, número de personas. **No tiene** `min`, `max` ni `inputmode`: los límites se validan en código |
| `app-select` (`options`, `placeholder`, `error`, `required`) | taller y modalidad |
| `app-text-area` (`rows`, `maxLength`) | fecha deseada o comentarios. El `NG0500` que tenía se arregló en `contact-update` |
| `app-button` (`variant`, `fullWidth`, `type`, `clicked`) | envío, CTA de la banda y botón de cada tarjeta. **No sabe ser un enlace** (hallazgo abierto del roadmap): por eso ningún CTA de esta página es un `<a>` |
| `app-callout` | el aviso «no se reserva hasta hablar» |
| `environment.contact` (`whatsappNumber`, `whatsappDisplay`, `email`) | **única** fuente de contacto |
| Flujo WhatsApp de `contact` | `composeContactMessage`, `buildWhatsAppUrl`, `requiredTrimmed`, panel `aria-live`, `DOCUMENT.defaultView?.open(url, '_blank', 'noopener,noreferrer')` |

El `<main class="pt-header">` ya lo pone el layout: **el `pt-20` de `<main>` del frame no se implementa** (son los 80px de la cabecera fija).

## Goals / Non-Goals

**Goals**
- Una página de talleres fiel a la **estructura** del frame, con **marcadores** donde falta una decisión de la clienta, y de modo que cerrar la D5 sea cambiar **una constante y sus textos**, no la plantilla.
- Un formulario de reserva que **abre WhatsApp** y jamás afirma que algo se ha enviado ni reservado.
- Que cada medida salga de una clase del frame, traducida a nuestros tokens, y que lo que el frame pide y nuestras reglas prohíben esté listado **antes** de implementar.

**Non-Goals**: los de `proposal.md`. En concreto, ni precios ni fechas ni aforo, ni Supabase, ni dossier.

## Decisiones

### D-1. Los talleres salen de una constante tipada, con un `TODO(D5)`

`features/talleres/consts/workshops.const.ts`:

```ts
export interface Workshop {
  /** Estable: es el valor del desplegable y el `track` del @for. */
  readonly id: 'wire' | 'uv-resin' | 'totes';
  /** Prefijo de claves: `workshops.items.<id>.title|description|duration|level|includes|takeaway`. */
  readonly i18nKey: string;
  /** Marcador de color hasta D8; sin foto. */
  readonly mediaClass: string;
}
// TODO(D5): precios, fechas, aforo. Cuando existan, se añaden AQUÍ (priceEur, sessions, capacity)
// y una línea en workshop-card.html. No se muestran antes: ver spec «The page states no unconfirmed fact».
export const WORKSHOPS: readonly Workshop[] = [ … ];
```

- **Por qué texto en i18n y no en la constante**: la regla del proyecto es que el texto de interfaz pasa por Transloco; la constante lleva identificador y claves, nunca cadenas.
- **Por qué no hay campo `priceEur` todavía**: un campo sin plantilla que lo pinte es código muerto, y un campo con plantilla que lo pinta «si existe» es una puerta abierta a mostrar un precio sin que nadie lo decida. Se añade con la D5.
- **El desplegable del formulario se deriva de `WORKSHOPS`** más una opción fija `custom` («Experiencia personalizada»). Un test fija que añadir un taller a la constante añade tarjeta y opción sin tocar la plantilla.

### D-2. El envío es abrir WhatsApp (decisión ya tomada en `contact-update`, D-1)

Se aplica la misma decisión a la reserva y se **pide al usuario que la confirme para talleres** dentro de la D5 («¿email con Resend, WhatsApp o ambos?»). Mientras no diga otra cosa: sin servidor, sin claves, sin almacenar nada.

Todo lo de `contact-update` D-2 aplica igual: el envío se abre **desde el manejador** con `DOCUMENT.defaultView?.open(url, '_blank', 'noopener,noreferrer')`; con `noopener` el valor devuelto es siempre `null`, así que la página **no puede saber** si se abrió. Tras el envío aparece el panel `aria-live="polite"`: «hemos **intentado** abrir WhatsApp con tu solicitud; si no se ha abierto, usa el enlace; tu solicitud nos llega cuando pulses enviar allí», más un enlace «Abrir WhatsApp de nuevo» a la misma URL. **El formulario no se vacía.** Ningún texto posterior al envío contiene «enviado», «recibido», «entregado», «reservado», «confirmado», «sent», «received», «delivered», «booked» ni «confirmed».

Lo que **no** se copia: el frame pinta `¡Gracias {nombre}! Hemos recibido tu consulta…`, que es falso (el `<form>` no tiene `action` y `handleFormSubmit` solo hace `classList.remove('hidden')`). Un test de la página falla si ese texto o equivalente existe.

### D-3. Código compartido con `/contacto`: extraer tres símbolos, no copiarlos

`requiredTrimmed` y `emailValidator` están **dentro de `contact.ts`** (no exportados), y `buildWhatsAppUrl` y `EMAIL_PATTERN`/`isValidEmail` viven en `features/contact/`. Importarlos desde otra *feature* crea un acoplamiento de página a página; copiarlos duplica un patrón que ya tuvo un bug de rendimiento (`a@` + 50 000 puntos congelaba el hilo 4 s). Se extraen a `shared/utils/forms/` (`required-trimmed.ts`, `email.ts`) y `shared/utils/whatsapp/` (`build-whatsapp-url.ts`), **moviendo sus specs con ellos**, y `contact` pasa a importarlos. **Cero cambio de comportamiento**: los 50+ tests de `contact` y `contact-form.const.spec.ts` siguen pasando sin tocar sus aserciones (solo cambia la ruta del `import`). `composeContactMessage` **no** se generaliza: cada página compone su borrador con sus etiquetas.

*Alternativa descartada*: hacer genérico el formulario de contacto y reutilizarlo con otra lista de campos. Los dos formularios divergen en campos, validaciones y copy; un componente configurable acabaría con más ramas que líneas.

### D-4. El mensaje, en el idioma activo

`features/talleres/utils/workshop-message.ts` (función pura): saludo; taller (etiqueta traducida, no el `id`); modalidad; personas; nombre; correo; y, solo si no está vacío, el texto libre. Topes de longitud en `consts/workshop-form.const.ts` (nombre 80, correo 120, texto 500: **los mismos que `contact`**, con el mismo aviso de que no son un límite documentado de WhatsApp). Personas: entero de 1 a 99. **99 es un tope técnico, no un aforo**: el frame ofrece `max=25`, que sería una afirmación de aforo (D5). El error dice «escribe un número entre 1 y 99», no «el máximo es…».

### D-5. Validación, con las reglas de `contact`

Reactive Forms con `FormBuilder.nonNullable`. Correo: el patrón estricto compartido. Los primitivos no emiten blur: **los errores salen tras el primer intento de envío** y se corrigen en vivo después. Con el formulario inválido no se abre nada y el foco va al primer campo inválido (búsqueda por `id` a través de `DOCUMENT`). `requiredTrimmed` en nombre y correo: «   » no pasa. El texto libre **no es obligatorio** (el frame no lo marca).

Taller y modalidad son obligatorios y de lista cerrada (un validador comprueba que el valor es de la lista, porque `app-select` entrega la cadena del `<option>`).

### D-6. El botón de cada tarjeta preselecciona y mueve el foco

El frame lo hace con `selectWorkshop(name, price)` (JS suelto que busca el `<select>` por texto y hace `scrollIntoView` con comportamiento suave). Aquí:

- La tarjeta emite `reserve(id)`; la página hace `form.patchValue({ workshop: id })`, deja que Angular pinte, y **enfoca el desplegable de taller** por su `id`, a través de `DOCUMENT` y solo en el manejador del clic (nunca en el constructor: SSR).
- **Sin `behavior: 'smooth'`**: respeta de forma natural `prefers-reduced-motion`, y el foco programático ya desplaza lo necesario. `scroll-mt-header` evita que la cabecera fija tape el título del panel (`scroll-mt-28` del frame son 112px: aquí se usa el token de 80px + un margen).
- El nombre accesible de cada botón es «Reservar o consultar fechas» **más** un `<span class="sr-only">` con el título del taller: sin él, tres botones con el mismo nombre son indistinguibles en la lista de botones de un lector (SC 2.4.6). El texto visible va **primero**, para que SC 2.5.3 se cumpla.
- El CTA de la banda («Pedir propuesta a domicilio») hace lo mismo con `{ workshop: 'custom', mode: 'home' }`. **Es un `<button>`**, no un `<a href="#…">`, porque preselecciona; consecuencia: la página no responde a `/talleres#reserva` al cargar (el router no tiene `anchorScrolling` activado). No es un requisito del frame.

### D-7. Datos de contacto: solo `environment.contact`

El frame trae `hola@sublimecraftart.com`, un `wa.me/?text=…` **sin número** y «Te respondo en menos de 24h laborables». Aquí: el enlace «WhatsApp directo» es `buildWhatsAppUrl(environment.contact.whatsappNumber, <saludo traducido>)`, el correo es `mailto:` de `environment.contact.email` (que es `hola@sublimecraftart.es`), y **la promesa de 24 h no se implementa** (es un plazo de servicio que nadie ha confirmado; la página de contacto lo prohíbe en su spec). El enlace de WhatsApp lleva `rel="noopener noreferrer"` y texto oculto «(se abre en una pestaña nueva)».

### D-8. Dossier, `<dialog>` y FAQ

- **Dossier (PDF): se omite entero** —el segundo botón de la banda y el cuadro `picture_as_pdf` del panel oscuro—. El fichero no existe, y un enlace con `download` a una ruta que da 404 es una promesa rota. La banda queda con un solo CTA. *Si Ester quiere dossier* (O-3), es un fichero en `public/` más una tarea; hasta entonces, nada.
- **`<dialog id="dialog-info">`: se omite.** Nada lo abre (ni `showModal()` ni un botón), así que es marcado muerto. **No se pliega en la FAQ**: sus tres pasos prometen «una señal de reserva» (un cobro) y «llegamos 20 minutos antes», dos afirmaciones de servicio sin confirmar. Si se quiere explicar el proceso a domicilio, es una pregunta más de la FAQ cuando haya texto confirmado.
- **FAQ con `<details>` nativo: se mantiene.** Es accesible de serie (teclado, estado expuesto, sin JS). Cambios: el título de sección del frame es un `<h3>` sin `<h2>` previo → **`<h2>`**; el marcador triangular de Safari se oculta con `summary::-webkit-details-marker` en el `.scss` del componente (no existe utilidad Tailwind sin variante arbitraria); el icono es un SVG con `transition-transform duration-300` y rotación con `group-open:rotate-180`; el resumen mide ≥44px (`p-5` + línea de 14px/1,43 = 60px). El primero lleva `open`, como en el frame: es un atributo estático, igual en servidor y cliente (no hay riesgo de hidratación).

### D-9. Iconos: 13 SVG en línea, con un componente pequeño

El frame usa 21 nombres de Material Symbols (una fuente que no cargamos). Se **mantienen 13** (los que aportan estructura) y se **omiten 8**:

| Se implementa (13) | Dónde |
| --- | --- |
| `palette`, `spa`, `directions_car`, `redeem`* | 4 pilares |
| `local_shipping`, `group`, `favorite` | 3 rasgos de la banda |
| `schedule`, `workspace_premium`, `inventory_2` | filas de cada tarjeta |
| `chat`, `mail` | enlaces directos |
| `expand_more` | FAQ |

\* `featured_seasonal_and_gifts` en el frame; un icono de regalo sirve igual.

| Se omiten (8) | Por qué |
| --- | --- |
| `eco` (etiqueta de cabecera), `calendar_month` (etiqueta del panel oscuro) | adorno dentro de un texto que ya lo dice |
| `check_circle` (línea de rasgos) | la lista de tres frases funciona sin icono |
| `cottage` (antecabeza de la banda) | ídem |
| `arrow_forward` (CTA), `event` (botón de tarjeta), `send` (envío) | adorno en botones; `app-button` no los necesita |
| `download`, `picture_as_pdf` | el dossier no existe |

`WorkshopIcon` (`features/talleres/components/workshop-icon/`): `input.required<IconName>()` y un `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor">` con los trazos tomados de un `Record<IconName, string>` en `consts/workshop-icons.const.ts`. **Trazos propios, dibujados a 24px con línea de 1,5px**: no se copia ninguna librería (la licencia de Material Symbols es Apache-2.0 y se podría, pero meter 13 `d` de 600 bytes que nadie va a leer es peor que dibujar 13 formas simples). *Alternativa*: `@ng-icons` (la skill de Angular del proyecto lo menciona): **dependencia nueva, descartada** por la regla de no añadir dependencias.

### D-10. Voz del texto

El frame habla en **primera persona del singular** («Llevo el alma del taller», «preparo para ti», «te respondo»). El roadmap marca `hero.intro` —también en primera persona— como **la fila que más urge que lea Ester** porque afirma una biografía. Aquí se escribe en **plural de tienda** («Llevamos el taller», «Escríbenos»), que es la voz que ya revisó `contact.subtitle`, y todo el texto va a la tabla de texto pendiente. Cambia con una frase de Ester, no con la maqueta.

### D-11. Radios: todo a `rounded-lg` (8px), pendiente de O-6

El frame usa `rounded-2xl` (16px) en tarjetas y banner, `rounded-3xl` (24px) en panel de pilares y panel oscuro, `rounded-xl` (8px en su configuración) en pilares y FAQ, `rounded-full` (12px en su configuración) en píldoras y `rounded-lg` (4px) en botones y cajas. **Nuestra escala llega a 8px** (`rounded-lg`) y la regla del sistema es «cards `rounded-lg`». La traducción: tarjetas, banner, panel de pilares, panel oscuro, tarjeta del formulario, pilares y FAQ → `rounded-lg`; píldoras → `rounded-chip` (12px, exacto); botones y campos → los de sus primitivos (`rounded-field`, 2px; el frame pone 4px). **O-6** pregunta si se quieren radios mayores; añadir `--radius-card` (16px) y `--radius-panel` (24px) es tocar `src/tailwind.css`, **un fichero en serie** que esta propuesta no toca.

### D-12. Hover de tarjeta: sin `-translate-y-1`

El frame eleva la tarjeta 4px al pasar (`hover:-translate-y-1 hover:shadow-md`). Se descarta el desplazamiento (movimiento sin función en una tarjeta cuyo clic no es la tarjeta, y en táctil el «hover» se queda pegado tras tocar) y `shadow-md` (sombra pesada, prohibida). Queda `hover:shadow-ambient` (con `transition-shadow duration-300`) y el **zoom lento de la imagen** (`group-hover:scale-105 duration-500`, con `motion-reduce:transform-none`); como el marco es un marcador sin foto, el zoom afecta al marco de color y se puede quitar sin pérdida si resulta raro. **No se añade `cursor-pointer` a la tarjeta**: no es clicable, solo su botón.

### D-13. Cuadrícula de pilares: 1 / 2 / 4 columnas, con el salto a 4 en `xl`

El frame usa `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`. Medido con nuestro contenedor (1200px, `px-gutter md:px-lg`, panel `p-8 md:p-12`, `gap-6`, pilar `p-6`):

| Viewport | Ancho interior del panel | 4 columnas: ancho de columna → texto del pilar |
| --- | --- | --- |
| 1024 (`lg`) | 1024 − 96 − 96 = 832 | (832 − 72) / 4 = **190** → **142px** de texto: «Piezas listas y packaging» en 3 líneas y cada párrafo en 7-8 |
| 1280 (`xl`) | 1200 − 96 − 96 = 1008 | (1008 − 72) / 4 = **234** → **186px** de texto |

**Se usa `md:grid-cols-2 xl:grid-cols-4`**: de 768 a 1279 hay dos columnas (2×2), y cuatro solo cuando caben con aire. Se mide en la tarea de maquetación (a 1024 y a 1280) y se anota.

### D-14. Sección oscura: el contraste calculado, y un fallo de foco que el frame no ve

Fórmula de la SC 1.4.3 sobre los hex de `src/tailwind.css`; las mezclas con opacidad se componen sobre `deep-moss`:

| Par | Ratio | Veredicto |
| --- | --- | --- |
| `ivory-surface` #f8faf0 sobre `deep-moss` #2c3528 (título, enlaces) | **12,10** | cumple |
| `forest-mist` #d2dcd0 sobre `deep-moss` (cuerpo) | **9,04** | cumple |
| `forest-mist` sobre `deep-moss` + `forest-mist/20` (etiqueta del panel) | **5,40** | cumple |
| `forest-mist` sobre `deep-moss` + `forest-mist/10` (cuadro del dossier) | 7,01 | no se implementa |
| `sage-leaf` #8c9c82 sobre `deep-moss` | **4,37** | **no cumple como texto** (< 4,5); válido para un icono (≥ 3:1). El frame lo usa en iconos, no en texto |
| Borde de la etiqueta (`forest-mist/20` sobre `deep-moss`) | 1,67 | decorativo |
| **Anillo de foco compartido `outline-primary` #172014 sobre `deep-moss`** | **1,31** | **FALLA** (SC 1.4.11 / 2.4.7): en esta sección los dos enlaces directos tendrían un anillo casi invisible |

**Decisión**: los enlaces de la sección oscura llevan `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary` (blanco sobre `deep-moss`: **12,75**). Es un **desvío deliberado del anillo compartido**, justificado por el fondo; se anota aquí y se verifica con un test de contraste del anillo sobre el color computado (tarea 5.5). Los controles del formulario van en la tarjeta blanca interior, así que usan el anillo normal de los primitivos.

Otros pares de la página, para completar la tabla: `text-secondary` #54634c sobre blanco 6,43; `on-secondary-container` #586750 sobre blanco 6,05 (línea de rasgos de la cabecera); `deep-moss` sobre blanco 12,75; `on-surface-variant` sobre blanco 9,34; `outline` (borde de campo, lo pone el primitivo) sobre blanco 4,49; **`surface-container-high` (el borde de campo del frame) sobre blanco 1,23 → falla SC 1.4.11**; `sage-leaf` sobre blanco 2,92 (solo iconos).

## Estructura y espaciado reales del frame

Fuente: HTML de la pantalla `8a1bb137d241406ca3f3dbab93de95fb` (copia literal). Medidas con la escala del propio frame (Tailwind CDN; `spacing` por defecto de 4px; `rounded-lg`=4, `xl`=8, `full`=12, `2xl`=16, `3xl`=24). «Aquí» es nuestra traducción; **a 1280px** salvo que se diga otra cosa.

> **No se pudo abrir Stitch** al escribir esto: cada fila sale de las clases, no de una captura. La tarea 5.6 mide el resultado en el navegador y la tarea 5.7 lo contrasta con una captura del frame; las diferencias entran en una tabla de desviaciones.

### 0. Contenedor y ritmo vertical

| Qué | Frame | Aquí |
| --- | --- | --- |
| `<main>` | `pt-20 bg-surface-container-lowest`; hijo `flex flex-col w-full` | el layout ya pone `pt-header`; el canvas global ya es el del frame. No se repite |
| Contenedor | `relative w-full max-w-[1200px] mx-auto px-6 md:px-12 py-10 md:py-16 overflow-hidden` | `mx-auto max-w-content px-gutter md:px-lg py-10 md:py-16`. **`md:px-lg` = 48px**, exacto (el frame, 48; contact usaba 32). Se quita `overflow-hidden` salvo que un marcador decorativo lo necesite (ver banda): recortaría el anillo de foco de lo que quede en el borde |
| Orden y separaciones | cabecera → banda `mt-14` (56) → título de rejilla `mt-20 mb-8` (80 / 32) → tarjetas → pilares `mt-24` (96) → panel oscuro `mt-20` (80) → FAQ `mt-20` (80) | `mt-14`, `mt-xl mb-8`, `mt-24`, `mt-xl`, `mt-xl`; `56`, `96` y `32` sin token nombrado: escala numérica, no corchetes |

### 1. Cabecera

| Qué | Frame | Aquí |
| --- | --- | --- |
| Caja | `flex flex-col items-center text-center max-w-3xl mx-auto space-y-6` | `max-w-3xl` = 768px (no hay `--spacing-3xl`: compila nativo); `space-y-md` (24px) |
| Etiqueta | `inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-forest-mist/30 text-deep-moss border border-forest-mist/40`; icono `eco` 14px; texto `uppercase tracking-widest text-[11px]` | `inline-flex items-center rounded-chip bg-forest-mist/30 px-sm py-chip-y border border-forest-mist/40 text-label-sm font-semibold tracking-eyebrow uppercase text-deep-moss`. Sin icono. `px-3` (12) → `px-sm` (16); `text-[11px]` → **`text-label-sm` (12px)**; `tracking-widest` (0,1em) → `tracking-eyebrow`. Contraste 11,55 |
| h1 | `text-headline-xl` 48px/1,1/-0,03em/700, `text-primary font-bold tracking-tight` | `text-h2 md:text-h1 text-deep-moss`: 32px por debajo de `md`, 48px desde ahí (precedente de `contact`; el frame no tiene variante móvil). El peso y el tracking vienen del token: sin `font-bold` ni `tracking-tight` |
| Entradilla | `text-body-lg` 18/1,6 `text-on-surface-variant leading-relaxed` | `text-body-md md:text-body-lg text-on-surface-variant`; `leading-relaxed` se retira (el token ya trae 1,6) |
| Rasgos | `flex items-center gap-4 text-on-secondary-container text-xs font-semibold tracking-wider uppercase pt-2`; icono `check_circle` y puntos `•` en `text-sage-leaf` | `<ul>` `flex flex-wrap justify-center gap-x-md gap-y-xs pt-xs text-label-sm font-semibold tracking-label uppercase text-on-secondary-container` (6,05:1); 3 `<li>`; **sin icono**; el `•` (decorativo, `sage-leaf` es 2,92:1 pero no es texto) entre elementos, `aria-hidden`. `text-xs` (12/16) → `text-label-sm` (12/**1**): si una frase parte en dos líneas, lh 1 queda apretado: se añade `leading-snug` |

### 2. Banda «a domicilio»

| Qué | Frame | Aquí |
| --- | --- | --- |
| Caja | `relative rounded-2xl bg-surface-container-lowest border border-surface-container-high overflow-hidden shadow-sm p-8 md:p-12 flex flex-col lg:flex-row items-center justify-between gap-8` | `relative overflow-hidden rounded-lg bg-surface-container-lowest border border-outline-variant shadow-raised p-md md:p-lg flex flex-col lg:flex-row items-center justify-between gap-8`. Radio 16 → 8 (D-11); borde decorativo → `outline-variant` (1,71:1, no es límite de control); `shadow-sm` → `shadow-raised`; `p-8` (32) → `p-margin-safe`, `md:p-12` (48) → `md:p-lg`. Ancho interior a 1280: 1104 − 96 = **1008** |
| Marcador decorativo | `absolute -right-12 -bottom-16 w-80 h-80 rounded-full bg-forest-mist/20 blur-2xl pointer-events-none` | igual (`-right-12`, `-bottom-16`, `size-80`, `rounded-full` aquí es 9999px: es un círculo y así es lo que se quería; `blur-2xl` nativo), con `aria-hidden="true"`. Es lo único que justifica el `overflow-hidden` de la caja |
| Texto | `max-w-2xl space-y-4 relative z-10` | `max-w-2xl` (672px, nativo) `space-y-sm` (16) `relative z-10` |
| Antecabeza | `inline-flex items-center gap-2 text-deep-moss font-label-sm uppercase tracking-widest`; icono `cottage` | `<p class="text-label-sm font-semibold tracking-eyebrow uppercase text-deep-moss">`; sin icono |
| h2 | `text-headline-lg` 32/600 `text-primary tracking-tight font-semibold` | `text-h2-mobile md:text-h2 text-deep-moss` (28 → 32). *El frame no cambia de tamaño en móvil; el token `text-h2-mobile` existe para eso.* |
| Párrafo | `text-body-md text-on-surface-variant leading-relaxed` | `text-body-md text-on-surface-variant` |
| Rasgos | `grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2`; cada uno `flex items-center gap-2.5` + icono 18px `text-deep-moss` + `text-xs font-semibold uppercase tracking-wider text-on-surface` | `grid grid-cols-1 sm:grid-cols-3 gap-sm pt-xs`; `flex items-start gap-2.5`; `WorkshopIcon` 18px (`size-[18px]` prohibido → `size-5` = 20px: **+2px**, documentado); `text-label-sm font-semibold tracking-label uppercase text-on-surface leading-snug`. `items-center` → `items-start` porque una frase puede ocupar dos líneas con `leading-snug` |
| Columna de CTA | `flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 relative z-10 w-full lg:w-auto` con 2 botones | `flex shrink-0 relative z-10 w-full lg:w-auto` con **1** `app-button` primario (`fullWidth` por debajo de `lg`, natural desde ahí, ver riesgo 5). Botón del frame: `px-6 py-3.5 rounded-lg text-label-md tracking-wider uppercase`; el primitivo: `px-cta-x py-cta-y rounded-field text-cta tracking-cta`. Cambia de `label-md` 14px a `cta` 12px y de 24 a 32px de padding: **el primitivo manda** |

### 3. Cabecera del catálogo

| Qué | Frame | Aquí |
| --- | --- | --- |
| Caja | `mt-20 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4`; un solo hijo | `mt-xl mb-8 flex flex-col gap-xs`. **Las dos clases `md:` no hacen nada con un solo hijo** (no hay nada que justificar a la derecha): se retiran |
| Antecabeza | `font-label-sm uppercase tracking-widest text-deep-moss block mb-1 font-semibold` | `text-label-sm font-semibold tracking-eyebrow uppercase text-deep-moss`; el `mb-1` (4px) → `gap-xs` (8px) de la caja: **+4px** |
| h2 | `headline-lg tracking-tight font-semibold` | `text-h2-mobile md:text-h2 text-deep-moss` |

### 4. Tarjeta de taller (×3)

Rejilla `grid grid-cols-1 lg:grid-cols-3 gap-8`: a 1280, (1104 − 2·32) / 3 = **346,67px** por tarjeta; a 1024, (960 − 64) / 3 = 298,67px.

| Qué | Frame | Aquí |
| --- | --- | --- |
| Tarjeta | `<article>` `bg-surface-container-lowest rounded-2xl overflow-hidden border border-surface-container-high shadow-sm flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:-translate-y-1` | `<article>` `group flex flex-col justify-between overflow-hidden rounded-lg bg-surface-container-lowest border border-outline-variant shadow-raised transition-shadow duration-300 hover:shadow-ambient`. Sin `-translate-y-1` (D-12). `transition-all` → `transition-shadow` (menos trabajo y no anima nada más por accidente) |
| Marco de imagen | `relative h-72 w-full overflow-hidden bg-forest-mist` (288px), `<img object-cover transform transition duration-500 hover:scale-105>` | `relative h-72 w-full overflow-hidden bg-forest-mist` con un `<div aria-hidden>` en lugar de `<img>`: **sin foto** (D8; no hay foto de taller en el repositorio y las tres de producto no sirven con un alt que diga «taller»). Cuando haya fotos: `NgOptimizedImage` con `fill` y `object-cover` |
| Etiqueta sobre la imagen | `absolute top-4 left-4`; `bg-surface-container-lowest/95 backdrop-blur-sm text-deep-moss px-3 py-1 rounded-full text-label-sm uppercase tracking-wider font-semibold border border-forest-mist/40 shadow-xs` («Estudio & A Domicilio») | `absolute top-sm left-sm`; `rounded-chip bg-surface-container-lowest/95 backdrop-blur-sm px-sm py-1` (el 4px vertical no tiene token: escala numérica); `text-label-sm font-semibold tracking-label uppercase text-deep-moss`; sin `shadow-xs`. Contraste 12,54 |
| Cuerpo | `p-6 md:p-7 space-y-4` | `p-md md:p-7 space-y-sm` (28px con escala numérica; sin token) |
| h3 | `headline-md` 24/1,3/600 `tracking-tight leading-snug font-semibold` | `text-h3 text-deep-moss`, sin `leading-snug` (el token trae 1,4; el frame 1,3 → 1,3 con `leading-snug` = 1,375: **+0,075**, se acepta el token) |
| Descripción | `font-body-md text-body-md … text-sm leading-relaxed` (la clase `text-sm` pisa a `text-body-md`: 14px) | `text-body-sm text-on-surface-variant` (14/1,43; el frame 14/1,625). Más apretado: **−0,19 de interlineado**, aceptado por seguir el token |
| Filas de datos | `space-y-2.5 pt-3`; cada una `flex items-center gap-3 text-xs text-on-surface`; icono 16px `text-sage-leaf`; la tercera con **`truncate`** | `space-y-2.5 pt-3`; `flex items-start gap-3 text-body-sm text-on-surface`; icono `size-4` decorativo en `text-secondary` (6,43:1: el icono de `sage-leaf` es 2,92 y es adorno, pero aquí **acompaña** al texto, y un icono que refuerza el significado va mejor con contraste). **Sin `truncate`**: el texto parte en líneas (`items-start` y `min-w-0`). `text-xs` (12px) → `text-body-sm` (14px): +2px, porque 12px con lh 1 (`text-label-sm`) no sirve para texto que puede ocupar varias líneas |
| «Qué te llevas» | caja `p-3.5 rounded-lg bg-surface-container-lowest border border-surface-container-high text-xs text-deep-moss space-y-1`; rótulo `font-bold uppercase tracking-wider block text-[10px]`; texto `text-xs leading-normal text-on-surface-variant` | caja `p-sm rounded-field bg-surface-container-low space-y-xs` (**el fondo `surface-container-low` sustituye al borde de `surface-container-high`, que era 1,23:1 y decorativo; así se distingue la caja del resto sin depender de un borde casi invisible**); rótulo `text-label-sm font-semibold tracking-label uppercase text-deep-moss` (**`text-[10px]` → 12px**; `text-label-xs` (10px) existe pero 10px con mayúsculas y tracking es ilegible como rótulo); texto `text-body-sm text-on-surface-variant` |
| Botón | `p-6 pt-0`; `w-full inline-flex … bg-deep-moss text-ivory-surface py-3.5 px-4 rounded-lg text-label-md uppercase tracking-wider hover:bg-secondary transition duration-200`; texto + icono `event` | `px-md pb-md`; `app-button` primario `fullWidth`, sin icono, con el `sr-only` del título. `duration-200` (rápida, prohibida) → `duration-300` del primitivo. `hover:bg-secondary` (contraste de ivory sobre `secondary` 6,10) → `hover:opacity-90` del primitivo |

### 5. Panel de pilares

| Qué | Frame | Aquí |
| --- | --- | --- |
| Panel | `mt-24 pt-16 bg-surface-container-lowest border border-surface-container-high rounded-3xl p-8 md:p-12 shadow-sm` | `mt-24 rounded-lg border border-outline-variant bg-surface-container-lowest p-margin-safe pt-16 md:p-lg shadow-raised`. **Orden real de las clases**: `p-8` y `pt-16` van sin variante y `md:p-12` con ella; en el CSS emitido `md:p-12` gana a `pt-16`, así que **el 64px de arriba solo existe por debajo de `md`**; desde `md` el padding es 48 por los cuatro lados. La traducción lo conserva igual |
| Cabecera | `text-center max-w-xl mx-auto mb-12`; antecabeza `mb-2`, h2, párrafo `text-sm mt-2` | `text-center max-w-lead-lg mx-auto mb-lg`. **`max-w-xl` del frame compilaría a 80px aquí** (`--spacing-xl`): se usa `max-w-lead-lg` (576px, el valor que `xl` valdría). Antecabeza `text-label-sm font-semibold tracking-eyebrow uppercase text-deep-moss` y `mb-xs`; h2 `text-h2-mobile md:text-h2`; párrafo `mt-xs text-body-sm text-on-surface-variant` |
| Rejilla | `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6` | `grid grid-cols-1 gap-md md:grid-cols-2 xl:grid-cols-4` (D-13) |
| Pilar | `bg-surface-container-lowest border border-surface-container-high p-6 rounded-xl flex flex-col space-y-3 shadow-xs` | `flex flex-col gap-sm rounded-lg border border-outline-variant bg-surface-container-lowest p-md`. `space-y-3` (12) → `gap-sm` (16): **+4px**; sin `shadow-xs` |
| Icono | `w-10 h-10 rounded-full bg-forest-mist flex items-center justify-center text-deep-moss` + icono `text-xl` (20px) | `size-10 rounded-full bg-forest-mist flex items-center justify-center text-deep-moss`; `rounded-full` aquí son 9999px, un círculo (en el frame `full` son 12px, un cuadrado de esquinas redondeadas; **desviación aceptada**: se pide la forma que el nombre de la clase promete, y se anota para que el diseño la confirme), icono `size-5` |
| h3 | `h4` `headline-md text-base text-primary font-bold` («1. Materiales…») | **`<h3>`** (el `h4` saltaba un nivel); `text-body-md font-bold text-deep-moss` (16px) |
| Texto | `body-md text-xs text-on-surface-variant leading-relaxed` | `text-body-sm text-on-surface-variant` |

### 6. Panel oscuro y reserva

| Qué | Frame | Aquí |
| --- | --- | --- |
| Sección | `mt-20 scroll-mt-28` `id="contacto-talleres"` | `mt-xl scroll-mt-header` `id="reserva"`; `<section aria-labelledby>` |
| Panel | `bg-deep-moss text-ivory-surface rounded-3xl p-8 md:p-14 overflow-hidden relative shadow-lg` | `relative bg-deep-moss text-ivory-surface rounded-lg p-margin-safe md:p-14 shadow-ambient`. `shadow-lg` → `shadow-ambient`; `md:p-14` = 56px, numérico. Ancho interior a 1280: 1104 − 112 = **992** |
| Rejilla | `relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center` | `grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center`. Columnas: (992 − 11·40) / 12 = **46** → 7 col = **562px**, 5 col = **390px** |
| Columna de texto | `lg:col-span-7 space-y-5` | `lg:col-span-7 space-y-5` |
| Etiqueta | `inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-mist/20 text-forest-mist text-label-sm uppercase tracking-widest`; icono | `inline-flex rounded-chip bg-forest-mist/20 px-sm py-1 text-label-sm font-semibold tracking-eyebrow uppercase text-forest-mist` (5,40:1); sin icono |
| h2 | `headline-lg text-ivory-surface font-semibold tracking-tight` | `text-h2-mobile md:text-h2 text-ivory-surface` (12,10:1) |
| Párrafo | `body-md text-forest-mist leading-relaxed` | `text-body-md text-forest-mist` (9,04:1) |
| Cuadro del dossier | `p-4 rounded-xl bg-forest-mist/10 text-xs text-forest-mist flex items-start gap-3 max-w-xl` + botón | **No se implementa** (D-8) |
| Enlaces directos | `flex flex-wrap items-center gap-6 pt-3 text-sm`; `text-ivory-surface font-semibold` con iconos `chat`, `mail`, `schedule` | `<ul class="flex flex-wrap items-center gap-md pt-3 text-body-sm font-semibold text-ivory-surface">` con **dos** enlaces (WhatsApp y correo) con su icono de 18px (`size-5`) y anillo `outline-on-primary` (D-14); **sin** el «menos de 24h» ni el `schedule`. `•` entre ellos (decorativos) |
| Tarjeta del formulario | `lg:col-span-5 bg-surface-container-lowest text-on-surface p-6 md:p-8 rounded-2xl shadow-lg border border-surface-container-high` | `lg:col-span-5 rounded-lg bg-surface-container-lowest p-md md:p-margin-safe text-on-surface`; sin `shadow-lg` ni borde (está sobre un fondo oscuro: el contraste del propio fondo la separa). Ancho interior a 1280: 390 − 64 = **326px** |
| Título | `h3` `headline-md text-lg text-primary font-bold mb-4` | `h3` `text-title-sm text-deep-moss` (18/1,3/600; el frame 18/700) `mb-sm` |
| Formulario | `space-y-4`; etiquetas `text-[11px] uppercase tracking-wider text-deep-moss font-semibold mb-1`; controles `w-full bg-surface-container-lowest border border-surface-container-high text-on-surface text-sm py-2 px-3 focus:ring-0 focus:border-sage-leaf rounded-lg` | **los pone el primitivo**: etiqueta `text-label-sm` (12px, no 11) con `gap-xs` (8, no 4) a su campo; borde `outline` (**4,49:1**; el del frame, 1,23:1, falla SC 1.4.11); padding 15/11 (frame 12/8); `text-body-sm` (14, igual); anillo de foco compartido (el frame hace `focus:ring-0` y solo cambia el color del borde: **foco solo por color**); `rounded-field` (2px; frame 4). Separación `flex flex-col gap-sm` |
| Fila de dos | `grid grid-cols-2 gap-3` (Modalidad + Nº personas) | `grid grid-cols-2 gap-sm` (16, frame 12). Cada columna: (326 − 16) / 2 = **155px**; el `<select>` reserva 48px a la derecha (`pr-lg`) y 15 a la izquierda → **92px** para «A domicilio»; es justo. Si recorta a 1024-1280, **se apila en una columna** (`grid-cols-1 sm:grid-cols-2` en lugar de `grid-cols-2`). Se mide en 5.6 |
| Texto libre | `textarea rows="2"` | `app-text-area rows="3"` (con 2 filas no se ve lo que se escribe); `maxLength` 500 |
| Botón | `w-full mt-2 bg-deep-moss text-ivory-surface text-xs py-3 px-4 rounded-lg tracking-widest uppercase hover:bg-secondary duration-200 shadow-sm`; texto + icono `send` | `app-button` primario `fullWidth type="submit"`, sin icono ni sombra |
| Aviso y línea de datos | no existen | `app-callout` («no se reserva hasta hablar») **antes** del botón y una línea `text-label-sm text-on-surface-variant` **después** («al enviar se abre WhatsApp… esta web no guarda tus datos»), igual que `contact` |
| Mensaje de éxito | `<p class="text-xs text-center text-secondary hidden pt-2 font-semibold">` + JS | **panel honesto con `aria-live`** (D-2); la región vive siempre en el DOM, vacía hasta el envío |

### 7. FAQ

| Qué | Frame | Aquí |
| --- | --- | --- |
| Sección | `mt-20 max-w-3xl mx-auto` | `mt-xl mx-auto max-w-3xl` (768px) |
| Cabecera | `text-center mb-8`; antecabeza `mb-1`; `<h3 headline-md font-semibold>` | `text-center mb-8 flex flex-col gap-xs`; **`<h2>`** con `text-h3 text-deep-moss` (24px, visualmente el mismo) |
| Lista | `space-y-3` (12) | `flex flex-col gap-3` |
| `<details>` | `group bg-surface-container-lowest border border-surface-container-high p-5 rounded-xl transition duration-200 shadow-xs` | `group rounded-lg border border-outline-variant bg-surface-container-lowest p-5 transition-colors duration-300` |
| `<summary>` | `flex justify-between items-center cursor-pointer list-none font-bold text-on-surface text-sm`; icono `expand_more text-deep-moss transition group-open:rotate-180` | `flex items-center justify-between gap-sm cursor-pointer text-body-sm font-bold text-on-surface` + `list-none` + `summary::-webkit-details-marker` en `.scss`; icono SVG `size-5 shrink-0 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none`; anillo `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary` en el `<summary>` (el frame no lo define: el navegador pone el suyo, que el reinicio de Tailwind deja sin tocar, pero se fija el del sistema por coherencia). Alto: 20 + 20 (lh 1,43 × 14) + 20 = **60px**, cumple 44 |
| Respuesta | `font-body-md text-xs text-on-surface-variant mt-3 leading-relaxed` | `mt-sm text-body-sm text-on-surface-variant` |

### Lo que el diseño pide y nuestras reglas prohíben

| En el diseño | Por qué no vale | Traducción |
| --- | --- | --- |
| `max-w-[1200px]`, `text-[11px]`, `text-[10px]` | valores arbitrarios | `max-w-content`; `text-label-sm` (12px) para ambos. **10px** (`text-label-xs`) existe pero es ilegible como rótulo en mayúsculas |
| `text-xs` (12/16) para texto multilínea | fuera de la escala y con lh 1 en `text-label-sm`, ilegible si parte | `text-body-sm` (14/1,43). +2px, ganado en legibilidad |
| `tracking-widest`, `tracking-wider`, `tracking-tight` | `tracking-widest` (0,1em) y `wider` (0,05em) ya existen como `tracking-eyebrow` y `tracking-label`; `tight` lo trae el token de cada título | `tracking-eyebrow`, `tracking-label`, ninguno en títulos |
| `font-headline-lg`, `font-label-sm`… | **son clases de la configuración de Stitch**, no de la nuestra: `lint:tokens` las rechazaría | `text-h2`, `text-label-sm`… |
| `border-surface-container-high` en controles (1,23:1) | SC 1.4.11 | `border-outline` (4,49:1): lo pone el primitivo |
| `focus:ring-0 focus:border-sage-leaf` | foco solo por color, y `sage-leaf` como borde de control | anillo compartido de los primitivos |
| `rounded-2xl` / `3xl` / `xl` / `full` | 16/24px no existen en nuestra escala; `rounded-full` del frame son 12px y aquí 9999 | D-11 |
| `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xs` | sombras pesadas o fuera del sistema | `shadow-raised` (reposo) y `shadow-ambient` (elevación); ninguna en pilares ni FAQ |
| `hover:-translate-y-1` | movimiento sin función | D-12 |
| `truncate` en «Incluye» | corta el texto en una línea y lo esconde para quien amplía el texto | sin `truncate`; el texto parte |
| `transition duration-200`, `transition` sin duración | mínimo `duration-300` | `duration-300` |
| `text-primary` en títulos | el roadmap decidió `deep-moss` para títulos (D-3 de `ui-primitives`) | `text-deep-moss` |
| `hover:bg-secondary` en botones | los botones los resuelve `app-button` | `hover:opacity-90` del primitivo |
| `text-sage-leaf` en texto | 2,77-2,92:1 sobre blanco, 4,37:1 sobre `deep-moss` | solo iconos y puntos decorativos |
| Material Symbols (fuente) | no la cargamos | D-9 |
| `<dialog>` sin disparador, enlace `download` a un PDF inexistente | marcado muerto y promesa rota | D-8 |
| Cifras `55 / 60 / 45` en el JS, `min=1 max=25`, «6-8 personas», «24h» | D5 y afirmaciones de servicio | no se implementan; tope técnico 99 (D-4) |
| `<h4>` bajo `<h2>`, `<h3>` de FAQ sin `<h2>` | saltos de nivel | D-5/§5/§7 y jerarquía de abajo |

### Jerarquía de encabezados (la que se implementa)

`h1` Experiencias y talleres creativos → `h2` banda «a domicilio» → `h2` catálogo → `h3` ×3 títulos de tarjeta → `h2` «La experiencia Sublime Craft Art» → `h3` ×4 pilares → `h2` «Diseñemos tu taller perfecto» → `h3` «Solicitud de reserva» → `h2` «Preguntas sobre los talleres». Las antecabezas son `<p>`, no encabezados. Cada `<section>` lleva `aria-labelledby` apuntando a su `h2`. El pie aporta dos `<h2>` a todas las páginas (hallazgo abierto del roadmap): no es de este change.

## Texto pendiente de revisión

**Todo el texto de la página lo escribió una máquina** (Stitch) o esta propuesta. Va a la tabla «texto de marca escrito por máquina» de `openspec/ROADMAP.md` **al archivar** (no antes: el roadmap es un fichero en serie). Estado de cada cadena: **copiada** = del frame con ajuste de voz, **reescrita** = el frame afirma algo sin confirmar y se cambia, **omitida** = no se implementa. Las claves cuelgan de `workshops.*`.

| Clave | Estado | Qué dice / por qué |
| --- | --- | --- |
| `hero.badge` | copiada, **O-4** | «Presencial y a domicilio» (frame: «Modalidad Presencial y A Domicilio»). Afirma dos modalidades |
| `hero.title`, `hero.lead` | copiada | «Experiencias y talleres creativos»; la entradilla del frame («Aprende el arte de crear con tus propias manos…») en plural |
| `hero.traits.*` (3) | copiada | «Materiales nobles», «Grupos reducidos», «Sin experiencia previa». «Reducidos» y «sin experiencia» son promesas cualitativas |
| `home.eyebrow`, `home.title` | copiada, **voz** | «Experiencias nómadas y eventos a medida»; «¿Celebras un cumpleaños, despedida o tarde entre amigas?» |
| `home.body` | **reescrita**, **O-4** | el frame: «Llevo el alma del taller al espacio seleccionado. Transporto todo el kit…». Pasa a plural y **afirma un servicio a domicilio** que nadie ha confirmado |
| `home.features.*` (3) | **reescrita** | «Todo el material incluido», «Grupos privados a medida» (frame: «**Mínimo 6-8 personas**», un aforo: se omite la cifra, **O-2**), «Asesoría individualizada» |
| `home.cta` | copiada | «Pedir propuesta a domicilio» |
| `catalog.eyebrow`, `catalog.title` | **reescrita**, **voz** | «Catálogo»; «Nuestros talleres monográficos» (frame: «de temporada», que promete una rotación; «**Mis** talleres») |
| `items.wire.*` | copiada / **reescrita** | título «Alambrismo y joyería»; descripción del frame; **«Incluye»: «Alambre, piedras, fornituras y alicates»** (frame: «Hilos nobles, fornituras, gemas y alicates») |
| `items.uv-resin.*` | copiada / **reescrita** | título «Joyería en resina UV»; descripción del frame; **«Incluye»: «Resina UV, lámparas, pigmentos y moldes»** (frame: «Resina UV **ecológica**»: afirmación de producto); **«Qué te llevas»: «Un colgante artesanal y pendientes encapsulados, listos para lucir»** (frame: «fornituras **antialérgicas**»: afirmación de salud) |
| `items.totes.*` | copiada / **reescrita** | título «Tote bags DTF»; descripción del frame; **«Incluye»: «Bolsa de lona, diseños y stickers DTF»** (frame: «Bolsa de lona de alto gramaje y **tintes textiles**»: **contradice la técnica**, que son stickers DTF, no tintes, y «alto gramaje» es una especificación sin confirmar) |
| `items.*.duration`, `items.*.level` | copiada, **O-5** | «2-2,5 h aprox.» / «Iniciación / todos los niveles»; «3 horas aprox.» / «Todos los niveles»; «1,5-2 h aprox.» / «Fácil y creativo». Son los valores del frame; ninguno confirmado |
| `items.*.takeaway` | copiada | «Una pieza terminada en alambre»; «Una tote bag totalmente personalizada» |
| `items.badge` | copiada, **O-4** | «Estudio y a domicilio» |
| `items.reserve` | copiada | «Reservar o consultar fechas» |
| `pillars.eyebrow`, `pillars.title`, `pillars.lead` | copiada | «Filosofía y calidad Sublime»; «La experiencia Sublime Craft Art»; «Cada sesión está concebida como un refugio de creatividad consciente y desconexión digital» |
| `pillars.materials.*` | **reescrita** | «Materiales y herramientas profesionales / No tienes que comprar nada: preparamos todo para ti» (frame: «resinas **no tóxicas**, hilos **no corrosivos**»: afirmaciones de seguridad) |
| `pillars.guidance.*` | copiada | «Trato cercano y guiado» |
| `pillars.home.*` | **reescrita**, **O-4** | «Modalidad a domicilio»; sin «fiestas privadas» ni lista de ocasiones |
| `pillars.pieces.*` | **reescrita** | «Piezas listas y bien empaquetadas» (frame: «estuches artesanales **biodegradables**»: afirmación de producto) |
| `booking.badge`, `booking.title`, `booking.lead` | copiada / **reescrita** | «Contacto y grupos privados»; «Diseñemos tu taller perfecto»; «¿Quieres reservar plaza para un taller o prefieres organizar una sesión privada en tu domicilio? Escríbenos directamente o déjanos un mensaje» (frame: «**en mi estudio**»: un lugar) |
| `booking.whatsapp`, `booking.whatsappDraft` | nueva | «WhatsApp directo»; «Hola, me gustaría información sobre los talleres» (el del frame, con número real) |
| `booking.form.*` | copiada / nueva | «Solicitud de reserva / fechas»; etiquetas «Taller de interés», «Modalidad», «Nº de personas», «Nombre completo», «Email de contacto», «Fecha deseada o comentarios»; placeholders; opciones «En el estudio», «A domicilio», «Experiencia personalizada» |
| `booking.notice` | nueva | «Enviar esta solicitud no reserva plaza: la reserva queda acordada cuando hablemos» |
| `booking.privacy` | nueva, **legal** | «Al enviar se abre WhatsApp con tu solicitud y esta web no guarda tus datos». Igual que en contacto: sin política de privacidad aún (change 14) |
| `booking.submit` | nueva | «Abrir WhatsApp con mi solicitud» |
| `booking.sent.*` | nueva | panel honesto de D-2 y «Abrir WhatsApp de nuevo» |
| `booking.errors.*` | nueva | nombre, correo (vacío y formato), taller, modalidad, personas (vacío, no entero, fuera de rango) |
| `booking.draft.*` | nueva | etiquetas del mensaje de WhatsApp |
| `faq.eyebrow`, `faq.title` | copiada | «Dudas frecuentes»; «Preguntas sobre los talleres» |
| `faq.experience.*` | copiada | «¿Es necesario tener experiencia previa en artesanía?» / «No. Te enseñaremos todo lo que necesitas saber. Solo hace falta paciencia, creatividad y ganas de aprender» |
| `faq.home.*` | **reescrita**, **O-2** | «¿Qué hace falta para un taller a domicilio?» / «El tamaño mínimo del grupo y el presupuesto se acuerdan al pedir la propuesta» (frame: «un mínimo de 6-8 personas… el presupuesto variará») |
| `faq.gift.*` | **reescrita** | «¿Se puede regalar la experiencia?» / «Escríbenos y vemos las opciones» (frame: «**tarjeta regalo**… por supuesto»: promete un producto que quizá no existe) |
| `seo.workshops.*`, `nav.workshops`, `footer.links.workshops` | nueva | título y descripción de la pestaña; «Talleres» |
| **Omitidas** | — | «Descargar Dossier (PDF)» ×2 y su cuadro; «Te respondo en menos de 24h laborables»; el `<dialog>` completo; la cifra «6-8 personas» y `max=25`; los precios; el mensaje «¡Gracias {nombre}! Hemos recibido tu consulta…» (falso) |

## Datos: recomendación del agente `data` (solo propuesta)

**El agente `data` no se ha ejecutado**: este change no toca esquema. Recomendación para cuando la D5 se cierre, **sin aplicar nada**:

1. **Hoy: ninguna tabla.** Tres talleres con textos fijos caben en una constante, y las solicitudes salen por WhatsApp. No hay datos personales almacenados y por tanto ninguna política RLS que diseñar.
2. **Si D5 trae fechas concretas** y Ester quiere editarlas sin desplegar: una tabla de solo lectura para el público.

```sql
-- PROPUESTA. No aplicar sin confirmación.
create table public.workshop_sessions (
  id           uuid primary key default gen_random_uuid(),
  workshop_id  text        not null check (workshop_id in ('wire', 'uv-resin', 'totes')),
  starts_at    timestamptz not null,
  capacity     int         check (capacity > 0),   -- nulo = sin límite publicado
  price_cents  int         check (price_cents >= 0),
  published    boolean     not null default false,
  created_at   timestamptz not null default now()
);
alter table public.workshop_sessions enable row level security;
create policy "public reads published sessions"
  on public.workshop_sessions for select to anon, authenticated using (published);
-- Sin políticas de insert/update/delete: se editan desde el panel o con la clave de servicio.
```

   La página la leería con un servicio como el de productos (que hoy **devuelve `[]` en silencio ante un error**: hallazgo del change 3; habría que distinguir «sin fechas» de «caído»).
3. **Una tabla de reservas** (`workshop_bookings`) **solo si** Ester quiere registro y control de plazas. Eso exige un camino de escritura (RPC con inserción anónima limitada o función de servidor), **datos personales almacenados** (nombre, correo) y por tanto la política de privacidad del change 14 **antes**, además de dejar de decir «esta web no guarda tus datos». **Se desaconseja** mientras WhatsApp cumpla.
4. Si la D5 pide también correo (Resend), es una función de servidor y claves nuevas: otro change.

## Decisiones abiertas

Cada una con la recomendación de esta propuesta. **Se cierran durante la revisión**; las respuestas se anotan aquí y en `tasks.md` (tarea 0.1) antes de maquetar.

| Id | Pregunta | Recomendación |
| --- | --- | --- |
| **D5** (roadmap) | Precios, fechas, aforo y qué hace el formulario | **Formulario: WhatsApp** (es lo ya decidido para contacto). **Precios, fechas y aforo: seguir sin mostrarlos** hasta que Ester los dicte; entonces se añaden a `workshops.const.ts` y una línea en la tarjeta |
| O-1 | ¿Se mantiene el correo como campo obligatorio? | **Quitarlo.** La conversación ocurre en WhatsApp, donde Ester ya tiene el número de quien escribe; el correo es un dato personal que se pide sin necesidad. Si Ester lo quiere como respaldo, dejarlo **opcional**. Esta propuesta lo implementa **obligatorio como el frame** hasta que se decida |
| O-2 | ¿Qué dice la FAQ sobre el tamaño del grupo a domicilio? | Texto sin cifra («se acuerda al pedir la propuesta»). Si Ester confirma «6-8», es una cadena |
| O-3 | ¿Hay dossier? | **No: omitirlo.** Si lo quiere, es un PDF en `public/` y una tarea |
| O-4 | ¿Son reales las modalidades «a domicilio» y «en el estudio»? | **Confirmarlo.** Hoy la página las afirma como marcadores. Si solo hay una, se retira la otra del desplegable, de la banda y de los pilares (cadenas y una constante) |
| O-5 | Duración y nivel de cada taller | Dejar los del frame como marcadores y marcarlos para Ester |
| O-6 | ¿Radios de 16 y 24px? | **No.** Mantener `rounded-lg`; añadir tokens es tocar `tailwind.css` y el sistema dice 8px para tarjetas |
| O-7 | ¿«Talleres» entra ya en la navegación? | **Sí**, con este change: los comentarios de `navbar.const.ts` y `footer.const.ts` lo anuncian y `/contacto` ya ofrece «Talleres». Si se prefiere esperar a D5, se omite la tarea 2.2 y la página queda accesible solo por URL |
| O-8 | Apuntar los CTA de la banda «En el taller» de la portada a `/talleres` | **Sí, en un change pequeño aparte**: cambia textos de otra página y los marcadores de `check-ssr` |
| O-9 | Los marcos de imagen son marcadores de color; ¿fotos de taller? | D8. Mientras tanto, marcador sin foto, como «En el taller» |

## Riesgos / Trade-offs

1. **Las medidas no salen de una captura.** Salen de las clases del frame. Un `max-w-xl` que compila distinto aquí ya engañó a `contact` y a la portada; la mitigación es la tarea 5.6 (medir en el navegador) y 5.7 (comparar con una captura).
2. **Sin registro de solicitudes.** Si la persona abre WhatsApp y no pulsa enviar, Ester no se entera. Aceptado en `contact-update`; aquí se repite en el spec («never claims»).
3. **Texto que da por hecho servicios** («a domicilio», «grupos reducidos», duraciones y niveles) queda como marcador, pero **va a producción si nadie lo revisa**. Mitigación: la tabla de arriba y que cada cadena esté en i18n (un cambio de texto, no de código).
4. **Extraer a `shared/` toca `contact`** (un change ya archivado). El riesgo es romper `/contacto`; se mitiga con que la tarea 1.1 **no cambia ninguna aserción** y con el e2e de contacto en la puerta final.
5. **Ancho del botón y de la fila Modalidad / Personas** (155px por columna a 1280). `app-button.fullWidth` no es responsivo (hallazgo ya registrado); se decide al implementar y se anota. La fila de dos campos puede apilarse si el select recorta.
6. **Foco programático al reservar.** Enfocar el `<select>` tras `patchValue` exige que Angular haya pintado; hay que esperar al siguiente ciclo (`afterNextRender` en el manejador). Si falla, el foco queda en el botón de la tarjeta y el valor sí está cambiado: se verifica con Playwright, no solo con Karma.
7. **Hidratación**: `<details open>`, un `<select>` con `[value]` y un número de personas son estáticos o idénticos en servidor y cliente; se comprueba igualmente con `test:e2e:hydration` (necesita `build:dev`).
8. **Conflictos de fusión** en `es.json`, `en.json` y `app.routes.ts`, que otra rama puede tocar a la vez (por ejemplo `feat/home-redesign` o la de tote bags). Los bloques son nuevos (`workshops.*`, `seo.workshops`), pero una clave nueva en `nav` y en `footer.links` es vecina de claves ajenas.
9. **El frame y Figma pueden diferir.** El roadmap da `3:1741` para Talleres y no se ha podido abrir; el HTML de Stitch es lo que se tomó. Si Figma dice otra cosa, manda Figma en estructura.
