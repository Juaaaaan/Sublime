# Design

## Context

Estado actual de `/contacto` (`features/contact/`, 16 + 55 + 43 líneas): un `IntroPageSection` (que pinta un `<h2>`), dos enlaces —WhatsApp y correo— leídos de `environment.contact`, un párrafo de aviso con clases a mano, el bloque «Madrid, Spain» con un `TODO RCA-28` y una foto de `picsum.photos`. No hay formulario, y el spec lo fija con el caso *«should not render a form that cannot send messages»*. Ver `proposal.md` para el motivo.

Lo que ya existe y se reutiliza, en `shared/components/ui/`:

| Primitivo | API relevante |
| --- | --- |
| `app-input` | `id`, `label`, `type` (admite `'tel'` y `'email'`), `placeholder`, `value`, `error`, `hint`, `required`, `valueChange` |
| `app-select` | `id`, `label`, `placeholder`, `options: SelectOption[]`, `value`, `error`, `required`, `valueChange` |
| `app-text-area` | `id`, `label`, `placeholder`, `value`, `error`, `hint`, `rows`, `required`, `maxLength`, `valueChange` |
| `app-button` | `variant`, `size`, `type` (`'submit'`), `disabled`, `fullWidth`, `clicked` |
| `app-callout` | aviso con `border-l-4 border-deep-moss`, itálica `text-body-sm` |

Los primitivos hablan por `input()`/`output()`, **no** por `ControlValueAccessor`: el formulario los conecta con `[value]` y `(valueChange)`.

Datos reales: `environment.contact` trae `whatsappNumber: '34690071950'`, `whatsappDisplay` y `email: 'hola@sublimecraftart.es'`. El diseño trae otros (`hello@sublimecraftart.com`, `wa.me/#` vacío): **son del generador y no se usan**.

## Goals / Non-Goals

**Goals:**
- Un formulario que, al enviarse, deja el mensaje **listo en la conversación de WhatsApp de la tienda**, y que nunca afirma que ha llegado.
- Que cada decisión de maquetación salga de una medida del frame, traducida a nuestros tokens, y que lo que el frame pide y nuestras reglas prohíben esté listado antes de implementar.
- Cerrar los cinco defectos de la página (idioma, `<h1>`, `max-w` arbitrario, aviso a mano, foto remota, ubicación sin confirmar).

**Non-Goals:**
- Todo lo del apartado *Non-goals* de la propuesta. En concreto: ningún cambio en `IntroPageSection`, que usan otras páginas; si necesita un nivel de encabezado configurable, es del change 16.

## Decisiones

### D-1. El envío es abrir WhatsApp; **decisión del usuario, 2026-12-01**

Se eligió, entre cuatro, abrir `wa.me` con el mensaje escrito. Quedaron descartados: correo desde servidor (Resend), Supabase y «solo maquetar». Razones: no hay servidor, ni claves, ni superficie de spam, y es coherente con el carrito (change 7), que también cierra por WhatsApp.

**Lo que cuesta**, dicho una vez: la tienda **no tiene registro** de las consultas. Si la persona abre WhatsApp y no pulsa enviar, Ester no se entera. Es una consecuencia aceptada de la decisión, y de ahí sale la regla del spec: la página no puede decir «enviado».

### D-2. Cómo se abre y qué pasa si no se abre

Al enviar un formulario válido se construye la URL `https://wa.me/<número>?text=<mensaje codificado>` y se abre en una pestaña nueva **desde el propio manejador del envío** (un gesto de la persona, así que el navegador no lo trata como ventana emergente no solicitada). Se abre con `DOCUMENT.defaultView?.open(...)`, nunca con `window` directo: la regla del proyecto, y en servidor `defaultView` es `null`.

`window.open` con `noopener` **devuelve siempre `null`**, así que la página no puede saber si se abrió o se bloqueó. Por eso, tras el envío, aparece un panel con:
- el texto «hemos **intentado** abrir WhatsApp con tu mensaje; si no se ha abierto, usa el enlace de abajo; tu consulta llega cuando pulses enviar allí» —«intentado» y no «abierto» porque la página no puede saberlo, y decir lo segundo sería la misma afirmación sin respaldo que se prohíbe en el spec—;
- **un enlace «Abrir WhatsApp de nuevo»** con la misma URL, para quien tenga bloqueadas las ventanas o no tenga WhatsApp instalado.

El panel es una región `aria-live="polite"`. El formulario **no se vacía**: si algo falla, la persona puede volver a intentarlo sin reescribir.

*Alternativa descartada:* navegar con `location.href`. Saca a la persona de la web y pierde el formulario.

### D-3. El mensaje, en el idioma activo

Una función pura compone el texto a partir de los valores y de las etiquetas traducidas: nombre, correo, teléfono, asunto (la etiqueta, no el valor interno) y mensaje, en líneas separadas. Las etiquetas pasan por Transloco como el resto de la interfaz, así que una persona que use el sitio en inglés ve el borrador en inglés.

**Tope de longitud**: el mensaje admite **500 caracteres**, y nombre, correo y teléfono topes proporcionados. **No es un límite documentado de WhatsApp**: es un tope prudente para que la URL, ya codificada (los acentos ocupan seis caracteres), no se acerque a longitudes que los navegadores o WhatsApp puedan cortar. Se verifica con un mensaje real en el límite antes de archivar (tarea 4.3).

### D-4. Validación

Reactive Forms con `FormBuilder`, todos los campos `nonNullable` y `Validators.required`.

- **Correo**: un patrón propio `algo@algo.algo`, con la última parte de **dos letras o más** (no existen TLD de una). `Validators.email` de Angular acepta `a@b`, que no es una dirección usable.
- **Teléfono**: se quitan espacios, guiones, puntos y paréntesis y se exige `^\+?\d{9,15}$`. Tolerante a propósito: el diseño pone «612 345 678» de ejemplo, pero la tienda puede recibir consultas desde fuera de España. **Pendiente de confirmar con Ester.**
- Los primitivos **no emiten el evento de pérdida de foco**, así que no hay «tocado»: los errores aparecen **tras el primer intento de envío** y se corrigen en vivo a partir de entonces. Es lo que el spec pide (los errores explican por qué no se envió) y evita regañar mientras se escribe.
- Al fallar el envío, el foco pasa al primer campo inválido, buscándolo por su `id` a través de `DOCUMENT`.

### D-5. Un `<h1>` propio, sin tocar `IntroPageSection`

La cabecera de la página se escribe en `contact.html` con su `<h1>`. `IntroPageSection` queda como está, porque lo usan otras páginas y darle un nivel configurable es trabajo del change 16 (la fila del roadmap sobre la jerarquía de encabezados). Tamaño: `text-h2` por debajo de `md` y `md:text-h1` desde ahí; el frame usa 36px y 48px, y no hay un 36px en la escala.

### D-6. Textos que se conservan y textos que cambian

- **Se conserva** `contact.subtitle` («Escríbenos sin prisa…») en lugar del texto del frame. El del frame está en primera persona y termina en «lo vemos **juntas**», que da por hecho el género de quien lee; el existente habla en plural y ya estaba revisado.
- **Cambia** `contact.title` en español de «Let's connect» a «Hablemos» (la mezcla de idiomas del roadmap). En inglés se queda como está.
- **Cambia** `contact.legalNotice`: «Tu consulta o encargo no queda formalizado hasta que hablemos personalmente y se confirme todo.»
- **Se retiran** `contact.studioLocation` y el bloque «Madrid, Spain».
- **Se añade** una línea bajo el botón: *al enviar se abre WhatsApp con tu mensaje y esta web no guarda tus datos.* Es cierta mientras nada se almacene, y hay un requisito del spec que lo mantiene así. Texto pendiente de revisión, y de comprobar con quien lleve la parte legal, porque aún no existe página de privacidad (change 14).

### D-7. La foto

Se sustituye la remota por **`images/home/rc-relax.png`**, que ya está en el repositorio, con `NgOptimizedImage`. Es la más cercana a «taller» (lavanda seca, alicates, un pincel y dos piezas de resina con pan de oro, verificado abriendo el fichero). Es un marcador hasta D8, igual que en la portada. Alt propio en `contact.image_alt`, en los dos idiomas.

### D-8. Los enlaces directos

Se conservan los dos enlaces, con el número y el correo **de `environment.contact`**, y se conserva que el número se vea (`whatsappDisplay`). El enlace de WhatsApp abre pestaña nueva, así que lleva texto oculto «(se abre en una pestaña nueva)» como el del pie. Sin `aria-label` que sustituya al texto visible, para no romper SC 2.5.3.

## Medidas del frame, traducidas

Fuente: pantalla `7109e2467024465d871ec6de43607f74`. Cada valor sale de su HTML.

| Qué | Frame | Aquí |
| --- | --- | --- |
| Contenedor | `max-w-[1200px] px-6 md:px-margin-safe`, `pt-32 pb-20` | `max-w-content px-gutter md:px-margin-safe`. Los 128px de arriba **incluyen los 80px de la cabecera fija**, que el layout ya reserva: quedan 48px (`pt-lg`). Abajo 80px (`pb-xl`) |
| Cabecera de página | `mb-12`; h1 serif 36/48px; texto 16/18px, `max-w-2xl`, `leading-relaxed` | 48px (`mb-lg`); h1 `text-h2 md:text-h1`; texto `text-body-md md:text-body-lg text-secondary`, `max-w-2xl` (nativa; `max-w-lg` y `max-w-md` compilan a 48 y 24px aquí) |
| Rejilla | 12 columnas, gap 32px y 48px en `lg`, `items-start`; formulario 7 col, lateral 5 | igual: `lg:grid-cols-12`, `gap-8 lg:gap-lg`, `lg:col-span-7` y `lg:col-span-5` |
| Tarjeta del formulario | blanca, radio 2px, borde `#E2E8DF`, sombra `0 2px 16px`, padding 24/32/40px | `bg-surface-container-lowest rounded-field border border-outline-variant shadow-raised p-md sm:p-8 md:p-10` (el borde es decorativo, no límite de control) |
| Separación del formulario | `space-y-6` (24px); nombre y correo en 2 columnas, gap 24px | `gap-md`; `md:grid-cols-2 gap-md` |
| Etiquetas y campos | 12px/600 mayúsculas; campo con borde `#E2E8DF`, padding 14/10px, `outline-none` | **los pone el primitivo**: borde `outline`, padding 15/11px, anillo de foco compartido |
| Ayuda del teléfono | `text-xs`, `text-[#54634c]` | `hint` de `app-input` (`text-label-sm`, frase normal) |
| Asunto | `<select>` con «Selecciona un motivo…» y 4 opciones | `app-select` con `placeholder` y `options` |
| Mensaje | `<textarea>` de 5 filas, sin redimensionar | `app-text-area` con `rows=5` y `maxLength` |
| Aviso | fondo `#F0F4EE`, `border-l-4 border-deep-moss`, itálica 14px | **`app-callout`**: es exactamente ese patrón |
| Botón | `px-8 py-3.5`, radio 2px, 12px, tracking `0.16em`, ancho completo en móvil | **`app-button` primario**: 32/14px, `text-cta`, `tracking-cta`. El ancho completo solo en móvil no existe como entrada responsiva: ver riesgo 6 |
| Foto | `aspect-[4/3]`, radio 2px, borde y sombra, `brightness-[1.02]` | `aspect-4/3 rounded-field border border-outline-variant`; sin filtro de brillo |
| Enlaces directos | tarjetas `p-5`, fondo `#F4F7F2` y `#F0F4EE` al pasar, borde `#E2E8DF`, icono de 24px, flecha que se desplaza. **Dos huecos distintos, que esta fila confundía**: 14px *entre las dos tarjetas* (`gap-3.5` de la cuadrícula) y 16px *dentro de cada una*, del icono al texto (`gap-4`); la foto queda a 24px de los enlaces (`gap-6` de la columna) | `p-5 bg-surface-container-low hover:bg-surface-container border border-outline-variant rounded-field`; cuadrícula `gap-3.5`, tarjeta `gap-sm`, columna `gap-md`; iconos SVG en línea, decorativos; flecha con `duration-300` |
| Rótulo de la tarjeta | `text-[11px]` bold mayúsculas | `text-label-sm`: 11px no está en la escala |

### Lo que el diseño pide y nuestras reglas prohíben

| En el diseño | Por qué no vale | Traducción |
| --- | --- | --- |
| `shadow-[0_2px_16px_rgba(…)]` en tarjeta y foto | valor entre corchetes | `shadow-raised` |
| `bg-[#…]`, `text-[#54634c]`, `placeholder:text-[#8C9C82]/70`, `#3d4a37` al pasar | hex en línea. Y el placeholder a `#8C9C82` al 70 % queda en torno a 2:1 | tokens (`text-secondary`, `bg-surface-container-low`); el primitivo ya pone `text-placeholder` (4,57:1) |
| `brightness-[1.02]`, `text-[11px]`, `gap-3.5` con corchetes | valores arbitrarios | se quitan o se resuelven con la escala numérica |
| Borde de campo `#E2E8DF` (1,25:1) y `outline-none` | por debajo de 3:1 como límite de control (SC 1.4.11) y foco solo por color | los pone el primitivo, con `border-outline` y el anillo compartido |
| `font-serif` en el h1 y en el nombre de marca | no hay familia serif (D3) | Nunito Sans, peso del token |
| `transition-transform` sin duración | 150 ms por defecto; el mínimo es `duration-300` | `duration-300` explícito |
| `target="_blank"` sin aviso | quien usa lector de pantalla no sabe que cambia de pestaña | texto oculto, como en el pie |
| Avatar y «Mi cuenta» de la cabecera | no hay sesión | no se implementa; la cabecera es la del change 2 |

## Riesgos / Trade-offs

1. **Hidratación del `<textarea>`.** El roadmap registra un `NG0500` en `/contacto` atribuido al primitivo `app-text-area`, y hoy esta página no tiene ninguno: el formulario lo trae de vuelta. Se comprueba **antes de maquetar** con `test:e2e:hydration` (que necesita `build:dev`). Si se reproduce, el arreglo es del primitivo —lo más probable es un nodo de texto dentro del `<textarea>` en lugar de `[value]`— y `ui-primitives` pasa a ser una capacidad modificada, con su escenario de hidratación.
2. **Sin registro de consultas.** Ya dicho en D-1. Si más adelante Ester quiere guardar las consultas, es un change aparte con servidor o datos.
3. **El tope de 500 caracteres es una suposición**, no un límite conocido (D-3). Se verifica a mano con un mensaje real.
4. **Ventanas bloqueadas o sin WhatsApp instalado**: cubierto por el enlace de reserva del panel (D-2), no por detección, que `noopener` hace imposible.
5. **Datos personales.** Nombre, correo y teléfono salen de la web hacia el WhatsApp de la propia persona. La web no los guarda ni los envía a ningún sitio, y la línea bajo el botón lo dice. No existe todavía política de privacidad (change 14); queda como pendiente de revisión.
6. **Ancho del botón.** El frame lo quiere a ancho completo en móvil y automático desde `sm`. `app-button` tiene `fullWidth` como entrada booleana, no responsiva. Opciones: un contenedor `flex flex-col sm:flex-row` cuyo hijo se estire, o aceptar el ancho natural. Se decide al implementar y se anota; la pasada móvil real es el change 15.
7. **Conflictos de fusión.** `public/i18n/es.json`, `en.json` y `openspec/ROADMAP.md` los edita también `feat/home-redesign`. Los bloques son distintos (`contact.*` frente a `hero.*`, `elements.*`…), pero el JSON de dos ramas que tocan claves vecinas puede dar conflicto. Se resuelve mergeando una rama antes que la otra, y **el roadmap se actualiza al archivar, no antes**.
8. **Opciones de asunto** que remiten a líneas aún sin página (talleres, tote bags, personalización): son motivos de consulta, no enlaces. Pendiente de Ester.
