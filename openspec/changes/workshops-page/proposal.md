# Proposal

## Why

La fila 12 del roadmap pide la página `/talleres`: tres talleres, razones para elegirlos y un formulario de reserva. Hoy **la ruta no existe** (`app.routes.ts` manda lo desconocido a la portada por el comodín), y tres sitios ya la dan por venir: la navegación y el pie lo dicen en sus comentarios («Joyería, Tote Bags y Talleres llegan con los changes 5, 13 y 12»), la portada tiene una banda «En el taller» cuyos CTA apuntan a `/contacto` y `/stock` porque su frame iba a `talleres`, y el desplegable de asuntos de `/contacto` ya ofrece «Talleres».

El diseño es la única pantalla de Stitch «Talleres - Sublime Craft Art» (`8a1bb137d241406ca3f3dbab93de95fb`, 7782px). Es relleno de IA en lo que dice (decisión del 2026-11-25) y tiene, además, **seis cosas que no se pueden implementar tal cual**:

1. **Un formulario que miente.** Su `handleFormSubmit` pinta «¡Gracias {nombre}! Hemos recibido tu consulta…» sin enviar nada. Es la misma afirmación falsa que el change `contact-update` prohibió.
2. **Un dossier en PDF que no existe**, enlazado dos veces (`download="Dossier-Talleres-Sublime.pdf"`).
3. **Precios (55, 60 y 45 EUR) que solo viven en el JavaScript** del frame y no se ven en las tarjetas: la decisión D5 sigue sin resolver.
4. **Afirmaciones de servicio sin confirmar**: «mínimo 6-8 personas», «máximo 25», «te respondo en menos de 24 h laborables», «a domicilio», «estuches biodegradables», «grupos reducidos». Las portadas anteriores retiraron exactamente este tipo de frases a propósito.
5. **Datos de contacto del generador** (`hello@sublimecraftart.com`, un `wa.me/` sin número) cuando la tienda tiene los suyos en `environment.contact`.
6. **Defectos de accesibilidad y de sistema**: bordes de campo a 1,23:1, `truncate` en las líneas «Incluye», un `<dialog>` que nada abre, tamaños de fuente entre corchetes, iconos de una fuente que no tenemos, niveles de encabezado saltados.

La propuesta implementa la **estructura** del frame, con **marcadores** donde falta una decisión de la clienta, y deja la D5 como decisión abierta que se cierra durante la revisión.

## What Changes

- **Nueva ruta `/talleres`** (carga diferida, prerender, título y descripción propios) y **enlace «Talleres»** en la cabecera y en el pie, que sus comentarios ya anunciaban.
- **Cabecera de página** con un único `<h1>`, etiqueta de modalidad, entradilla y línea de tres rasgos.
- **Banda «a domicilio»**: título, texto, tres rasgos con icono y **un** botón de CTA. El segundo botón del frame (dossier) **no se implementa**.
- **Tres tarjetas de taller** (alambrismo y joyería, joyería en resina UV, tote bags DTF) generadas desde **una constante tipada** (`features/talleres/consts/workshops.const.ts`) con un `TODO(D5)`: cuando la clienta cierre precios, fechas y aforo, **cambia un fichero** más sus textos de i18n. **No se muestra ningún precio.** Cada tarjeta lleva un botón «Reservar o consultar fechas» que preselecciona el taller en el formulario y mueve el foco allí.
- **Sección de cuatro pilares** («La experiencia Sublime Craft Art»).
- **Formulario de reserva** en un panel oscuro, con los primitivos del sistema y Reactive Forms. **El envío abre WhatsApp con el mensaje escrito**, reutilizando el flujo de `contact-update`: panel honesto «hemos intentado abrir WhatsApp» con `aria-live` y enlace de respaldo, sin guardar nada y sin decir nunca «enviado». Los datos de contacto salen de `environment.contact`.
- **Preguntas frecuentes** con `<details>` nativo.
- **Iconos como SVG en línea** (13), con un componente pequeño de la propia página, en lugar de la fuente Material Symbols.
- **Extracción mínima** de lo que `contact` y `talleres` comparten (validador `requiredTrimmed`, validador de correo y `buildWhatsAppUrl`) a `shared/`, para no copiarlo; los tests de `contact` siguen en verde sin cambios de comportamiento.
- Todo el texto por Transloco en `es.json` y `en.json`, con la lista «texto pendiente de revisión» en `design.md`.

## Capabilities

### New Capabilities
- `workshops-page`: qué ofrece `/talleres` —los talleres desde una sola fuente de datos, una reserva que abre WhatsApp, un panel que nunca afirma que algo se ha enviado— y qué no debe afirmar nunca (precios, plazas, plazos de respuesta, un dossier inexistente).

### Modified Capabilities
<!-- Ninguna. `site-navigation` ya exige que la navegación solo ofrezca páginas que existen
     («Navigation only offers pages that exist»): añadir «Talleres» al llegar la página lo
     cumple sin cambiar el requisito. `ui-primitives` no cambia: el `NG0500` del textarea se
     arregló en `contact-update`, y aquí solo se comprueba que no vuelve. -->

## Frames

- Pantalla de Stitch **`8a1bb137d241406ca3f3dbab93de95fb`**, «Talleres - Sublime Craft Art», proyecto `3544349756916163070`. **Es la única pantalla de talleres del proyecto**, así que el criterio del prefijo WEB no distingue entre variantes: se tomó la única que hay. Frame de Figma equivalente del roadmap: `3:1741`, «WEB Talleres».
- **No se ha podido abrir Stitch desde la sesión que escribió esta propuesta.** Estructura, clases y texto se tomaron de la copia literal del HTML (`talleres.html.md` y `_tailwind-config.md`, en el directorio de trabajo de la sesión). Las medidas de `design.md` salen de esas clases, traducidas con la configuración del propio frame (por ejemplo `rounded-lg` son 4px y `rounded-full` 12px). **Antes de dar la tarea de maquetación por buena hay que contrastarlas con una captura**, como hizo `contact-update` en su tarea 5.3.

## Non-goals

- **Ningún precio, fecha, plaza, aforo, ciudad ni plazo de respuesta visibles.** Son la D5 y las afirmaciones de servicio sin confirmar. Se implementan como marcadores o se omiten (ver `design.md`).
- **El dossier en PDF**, sus dos enlaces y el cuadro que lo anuncia. No existe el fichero.
- **El `<dialog>` «Cómo funciona A Domicilio»**: nada lo abre y sus pasos prometen «una señal de reserva» y «llegamos 20 minutos antes», dos afirmaciones sin confirmar.
- **Ninguna tabla de Supabase ni SQL.** El agente `data` **no** se ha ejecutado (sin cambio de esquema que revisar); su recomendación para más adelante está en `design.md`, solo como propuesta.
- **Ningún endpoint, ni Resend, ni claves**: es el mismo criterio de `contact-update`.
- **Fotos de taller** (D8): las tarjetas llevan un marco de color de marca, sin foto.
- **Apuntar los CTA de la banda «En el taller» de la portada a `/talleres`.** Es un cambio de otra página (change 3) y de sus textos; queda como seguimiento.
- Pasada móvil completa (change 15), política de privacidad (change 14) y tarjetas regalo (la FAQ las menciona; no hay flujo).
- Cambios en `src/tailwind.css`, `angular.json`, `tsconfig*`, `eslint.config.*` y dependencias: **no se prevé ninguno**.

## Decisiones pendientes

Dependen de la clienta o del usuario. **No se resuelven en esta propuesta.** Cada una lleva su recomendación en `design.md` (sección «Decisiones abiertas»):

- **D5 (roadmap)**: precios, fechas, aforo y qué hace el formulario. Esta propuesta **asume WhatsApp** para el formulario (decisión ya tomada para `/contacto`) y deja el resto como marcadores.
- **O-1** Si se mantiene o se retira el correo como campo obligatorio, ya que la conversación ocurre en WhatsApp.
- **O-2** Qué dice la frase sobre el tamaño del grupo a domicilio, que el frame cifra en «6-8».
- **O-3** Si Ester quiere un dossier; hasta entonces no hay enlace.
- **O-4** Si «a domicilio» y «en el estudio» son modalidades que ofrece de verdad.
- **O-5** Duración y nivel de cada taller (las filas «Duración» y «Nivel» de las tarjetas).
- **O-6** Los **radios de 16 y 24px** del frame no existen en nuestra escala (la mayor es 8px).
- **O-7** Si «Talleres» entra en la navegación de la cabecera con este change o se espera a D5.
- **Texto.** Todo lo escrito es relleno de Stitch y va a la lista «texto pendiente de revisión» de `design.md`.

## Impact

- **Nuevo**: `src/app/features/talleres/` (página, tres componentes pequeños, constantes, utilidades y specs) y `shared/utils/` con lo extraído.
- **Modifica**: `src/app/app.routes.ts` (una ruta), `src/app/features/contact/contact.ts` y `utils/contact-message.ts` (importan de `shared/` lo que se extrae), `src/app/shared/consts/nav/navbar.const.ts` y `footer.const.ts` (un enlace cada uno) y sus specs, `scripts/check-ssr.mjs` (un marcador), `e2e/routes.ts` y los specs de `e2e/` que recorren las rutas.
- `public/i18n/es.json` y `en.json`: bloques `workshops.*`, `seo.workshops.*` y una clave de navegación y otra de pie. **Ficheros en serie** con cualquier otra rama que los toque.
- **No se toca**: `openspec/ROADMAP.md` (la fila 12, la D5 y la tabla de texto pendiente se actualizan al archivar, como en `contact-update`), `src/server.ts`, `environment`, `src/tailwind.css` ni la configuración del proyecto.
- Sin dependencias nuevas.
