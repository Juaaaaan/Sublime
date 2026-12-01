# Proposal

## Why

Hoy `/contacto` son dos enlaces (WhatsApp y correo), un aviso escrito a mano y una foto de relleno. **No hay formulario**: uno anterior se retiró porque no enviaba nada, y el spec lo fija con un caso («should not render a form that cannot send messages»). El diseño WEB de la página añade un formulario con **teléfono obligatorio** y un aviso de que **la consulta o el encargo no queda formalizado hasta que hablemos**, que es lo que pide la fila 10 del roadmap.

La página arrastra además defectos que no dependen del diseño y que este change es el sitio natural para cerrar:

1. **Mezcla de idiomas**: el título es «Let's connect» sobre un texto en español (`contact.title`).
2. **Cero `<h1>`**: `IntroPageSection` pinta un `<h2>`, así que la página no tiene encabezado de primer nivel.
3. **`max-w-[1200px]` arbitrario** donde existe `max-w-content`, y un aviso a mano que debería ser `app-callout` (filas del roadmap marcadas «Change 7 o 10»).
4. **Foto de `picsum.photos`**: una imagen remota aleatoria que no tiene nada que ver con la marca.
5. **«Madrid, Spain» en duro**, con un `TODO RCA-28` que dice que la dirección está pendiente de confirmar con la clienta.

## What Changes

- **Formulario de contacto** con nombre, correo, **teléfono (obligatorio)**, asunto y mensaje. Validación en cliente y mensajes de error por campo. Se construye con los primitivos que ya existen (`app-input`, `app-select`, `app-text-area`, `app-button`) y Reactive Forms.
- **El envío abre WhatsApp con el mensaje ya escrito** (`wa.me/<número>?text=…`), con el número que ya está en `environment.contact`. **Decisión tomada el 2026-12-01**: sin servidor, sin claves y sin almacenar nada. Consecuencia que el diseño tiene que respetar: **el mensaje no ha llegado hasta que la persona pulsa enviar en WhatsApp**, así que tras el envío la página no puede decir «mensaje enviado».
- **Aviso de que el encargo no se formaliza hasta hablar**, con `app-callout` en lugar del párrafo a mano.
- **Cabecera propia con un único `<h1>`** («Hablemos» / «Let's talk») en lugar de `IntroPageSection`, que se queda como está para el resto de páginas.
- **Columna lateral**: una foto del propio repositorio en lugar de `picsum.photos`, y los dos enlaces directos (WhatsApp y correo) **con los datos reales de `environment.contact`**.
- **Se retira el bloque «Madrid, Spain»** y su clave `contact.studioLocation`: el diseño no lo tiene y la propia página lo marca como no confirmado.
- Todo el texto de la página por Transloco, en `es.json` y `en.json`.
- Se retiran las clases y valores que las reglas del proyecto prohíben (`max-w-[1200px]`, párrafo con fondo a mano).

## Capabilities

### New Capabilities
- `contact-page`: qué debe ofrecer `/contacto` —formulario validado, envío por WhatsApp, aviso de que nada se formaliza sin hablar, un único encabezado de primer nivel— y qué no debe afirmar nunca.

### Modified Capabilities
<!-- Ninguna de entrada. Si al comprobar la hidratación el `<textarea>` de `app-text-area`
     reproduce el NG0500 que registra el roadmap, el arreglo es del primitivo y entonces
     `ui-primitives` pasa a ser una capacidad modificada: ver design.md, riesgo 1. -->

## Frames

- Pantalla de Stitch **`7109e2467024465d871ec6de43607f74`**, «**WEB** Contacto - Sublime Craft Art» (2560×2510), proyecto `3544349756916163070`. Frame de Figma equivalente del roadmap: `3:1536`, «WEB Contacto».
- La API de Stitch devuelve el título **sin** el prefijo WEB. Se confirmó que es la pantalla correcta por **contenido**, no por parecido: contiene «Teléfono Móvil (Obligatorio)» y «Tu consulta o encargo no queda formalizado hasta que hablemos personalmente», que es exactamente lo que el roadmap pide para este change.

## Non-goals

- **Ningún endpoint nuevo ni envío por correo desde servidor.** No hay `/api/contact`, ni Resend, ni claves en el entorno.
- **Ninguna tabla de Supabase** ni almacenamiento de mensajes. El agente `data` no interviene.
- Captcha o protección anti-spam: sin servidor que proteger, no aplica.
- El formulario de reserva de talleres (D5, change 12) y el cuestionario de personalización (change 8). El asunto «Talleres» o «Personalización» es solo una opción del desplegable, no un enlace a esas páginas.
- Política de privacidad (change 14) y revisión móvil completa (change 15). La página apila en pantallas estrechas, pero la pasada móvil es de otro change.
- Foto real del taller (D8): se usa una foto del repositorio como marcador.
- Los tokens de `src/tailwind.css`: no se prevé añadir ninguno.

## Decisiones pendientes

Dependen de la clienta; **no se resuelven en este change** y no se inventan:

- **Ubicación del estudio.** Se retira «Madrid, Spain». Si Ester quiere mostrar una ciudad o dirección, hay que confirmarla.
- **Formato del teléfono.** El diseño lo pide obligatorio, con el ejemplo «612 345 678». Se propone validar de forma tolerante (dígitos, espacios y un `+` inicial, entre 9 y 15 dígitos) para no rechazar a quien escriba desde fuera de España. Hay que confirmarlo.
- **Opciones del asunto.** El diseño ofrece Joyería, Tote Bags, Talleres y Personalización. Tres de ellas son líneas que todavía no tienen página (changes 12, 13 y 8). Se mantienen como motivos de consulta; si Ester prefiere ofrecer solo las que ya vende, se recorta.
- **Texto de la página.** Es relleno generado por la IA de Stitch. Todo lo escrito va a la tabla «texto de marca pendiente de revisión» de `openspec/ROADMAP.md`.
- **Datos de contacto del frame.** El diseño trae `hello@sublimecraftart.com` y un `wa.me/#` vacío. **No se usan**: la página lee el número y el correo reales de `environment.contact` (`hola@sublimecraftart.es`, `+34 690 07 19 50`).

## Impact

- `src/app/features/contact/` (`contact.ts`, `contact.html`, `contact.scss`, `contact.spec.ts`): se reescribe.
- `public/i18n/es.json` y `en.json`: bloque `contact.*`. **Fichero en serie**: la rama `feat/home-redesign` también lo toca, así que habrá que mergear una rama antes que la otra.
- `openspec/ROADMAP.md`: la fila 10 y la tabla de texto pendiente. **También en serie** con la rama de la portada: se actualizará al archivar, después del merge, y no antes.
- No se toca `app.routes.ts` (la ruta ya existe), `src/server.ts`, `environment` ni `src/tailwind.css`.
- Sin dependencias nuevas.
