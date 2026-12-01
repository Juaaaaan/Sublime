# Proposal

## Why

La fila 8 del roadmap pide la página `/personaliza`. **Hoy no existe**: no hay ruta en `app.routes.ts`, ni feature, ni claves de i18n, ni entrada en el menú; tres sitios (`navbar.spec.ts`, `footer.spec.ts` y el comentario de `navbar.const.ts`) fijan incluso que `/personaliza` **no** se enlaza «hasta el change 8». Quien quiere un encargo a medida hoy solo tiene el botón «SOLICITAR ENCARGO» de `/stock`, que lleva a `/contacto`, y un asunto «custom» en el desplegable de contacto.

El diseño WEB de la página es un **cuestionario corto**: elegir categoría con tres tarjetas de radio y describir la idea, con un botón que inicia el diseño y un aviso de que ella se pondrá en contacto. El change `contact-update` (ya fusionado) construyó el patrón que esta página necesita: **enviar es abrir WhatsApp con el mensaje escrito**, sin servidor ni almacenamiento, y sin afirmar nunca que algo se ha enviado. Aquí se reutiliza, no se reinventa.

## What Changes

- **Nueva ruta `/personaliza`** (`features/customize/`, carga diferida, `data: { seo: 'customize' }`), con entrada en el sitemap, en el menú, en el pie y en la lista de rutas de e2e. Se invierten los tres «no enlazar `/personaliza`» de los specs, que dejan de ser verdad.
- **Cabecera** con un único `<h1>` y entradilla; **columna de inspiración** (foto de marcador + tarjeta «Proceso artesanal» con dos etiquetas) y **columna del cuestionario** (5/7 en 12 columnas), con las medidas del frame traducidas a nuestros tokens (ver `design.md`).
- **Cuestionario**: paso 1, categoría con **tarjetas de radio** (Joyería, Accesorios, Tote Bags; la primera marcada); paso 2, descripción libre obligatoria. Reactive Forms, errores tras el primer intento, foco al primer campo inválido.
- **El envío abre WhatsApp** con categoría y descripción ya escritas (misma regla que contacto, decisión del 2026-12-01): panel `aria-live` honesto («hemos **intentado** abrir…», enlace de reserva, nada de «enviado»), formulario sin vaciar, nada almacenado, frase de datos junto al botón.
- **Aviso** de que el encargo no se formaliza hasta hablar, con `app-callout`, **antes** del botón en el DOM.
- **Extensión de `app-radio-group`** con una variante `card` (tarjetas con icono opcional proyectado, estado seleccionado y foco visibles, área táctil de al menos 44px). No hay primitivo de tarjeta de radio; se extiende el existente en lugar de crear uno paralelo.
- **Extracción previa, sin cambio de comportamiento**: `buildWhatsAppUrl` y el validador `requiredTrimmed` salen de `features/contact/` a `shared/` porque esta página es el segundo consumidor y el carrito (change 7) será el tercero. Es la sección 1 de `tasks.md`, con los tests de contacto en verde antes y después.
- Todo el texto por Transloco, `es` y `en` con las mismas claves. Todo texto nuevo entra en la lista «texto pendiente de revisión» de `design.md`.

## Capabilities

### New Capabilities
- `customize-page`: qué ofrece `/personaliza` —categoría, descripción, envío por WhatsApp— y qué no afirma nunca.

### Modified Capabilities
- `ui-primitives`: `app-radio-group` gana la variante `card` (requisitos añadidos; los existentes no cambian).

## Frames

- Pantalla de Stitch **`6270a3b39a1e4d75a383352a1674af90`**, «Personalización - Sublime Craft Art (Redesign)» (2692 px de alto), **confirmada por el usuario** como la que se implementa. Frame de Figma equivalente del roadmap: `3:1651`, «WEB Personalización (Redesign)».
- `3:2749` («Personaliza tu Pieza (Updated)», en inglés) y `4:2` («Html → Body, formulario de personalización con WhatsApp») figuran en la fila 8 del roadmap pero **no se han leído en esta propuesta**: el HTML de la pantalla elegida ya fija el flujo (WhatsApp) y se sigue; ver decisión abierta 1.
- Otras pantallas de Stitch de la misma página (`998965d1…`, `5b3ecc99…`, 3400 px; `67ff03ed…`, 4398 px) tienen un cuestionario más rico. **No son la elegida.**
- Las medidas salen del HTML de la pantalla copiado literalmente (no se pudo abrir Stitch ni Figma desde esta sesión). Lo que el frame trae en inglés o con fuentes serif es relleno de la IA: se implementa la **estructura**, no las palabras (decisión del 2026-11-25).

## Non-goals

- **Ningún endpoint, ni Resend, ni Supabase, ni almacenamiento.** El agente `data` no interviene.
- **El cuestionario rico del roadmap** (tipo, colores, tamaño, resina, enganches): no está en el frame elegido. Ver decisión abierta 1.
- Subida de imágenes de inspiración: no se pide y exigiría almacenamiento.
- Páginas de Joyería, Tote Bags y Talleres (changes 5, 13, 12): las tarjetas de categoría son motivos de consulta, no enlaces.
- Que `/stock` o el asunto «custom» de contacto apunten a `/personaliza`: es razonable pero toca otras dos páginas; se propone como change aparte.
- Arreglar el área táctil de 20 px de la variante `list` del radio (fila del roadmap «Change 15»): esta página usa la variante `card`.
- Foto real (D8): marcador del repositorio. Página de privacidad (change 14). Pasada móvil completa (change 15).
- Tokens nuevos en `src/tailwind.css`: no se prevé ninguno.

## Decisiones pendientes

Dependen de la clienta o del usuario; **no se resuelven aquí**:

1. **¿Cuestionario corto (el del frame) o rico (el del roadmap)?** El frame elegido tiene solo categoría + descripción libre; el roadmap enumera tipo, colores, tamaño, resina y enganches, que salen de otras pantallas de Stitch no elegidas. **Recomendación: implementar el frame tal cual** (corto). Es lo que se confirmó, la clienta recibe el resto de detalles por la conversación de WhatsApp, y las constantes de categoría y el compositor del mensaje se escriben de modo que añadir campos después sea una línea y no una reescritura. Si se quiere el rico, es otro change con otro frame.
2. **Categorías.** «Joyería, Accesorios, Tote Bags»: el texto del frame es relleno de IA; «Accesorios» (icono de reloj) no es una línea que la tienda venda según el roadmap, y Tote Bags aún no tiene página. **Recomendación:** mantener las tres como motivos de consulta, marcadas pendientes de revisión; si Ester las cambia, es editar una constante y dos claves.
3. **¿Campo de nombre?** El frame no tiene ninguno. **Recomendación: no añadirlo**: la conversación de WhatsApp ya muestra el número y el perfil, y pedir menos datos es declarar menos.
4. **Longitud máxima de la descripción** (propuesta: 600 caracteres, por la misma razón que los 500 de contacto: que la URL codificada no se corte). Se verifica a mano con WhatsApp real (tarea 5.4).
5. **Enlace desde el menú y el pie**: se propone añadirlo (el comentario de `navbar.const.ts` dice que «vuelve con el change 8»). Si el usuario prefiere ocultarla hasta tener la foto real, se retira la tarea 4.1 sin tocar el resto.
6. **Texto de la página**: es relleno de IA; ver la lista de `design.md`.

## Impact

- Nuevo: `src/app/features/customize/` (componente, plantilla, constantes, función de mensaje, specs), `src/app/shared/utils/whatsapp/`, `src/app/shared/validators/`, `e2e/customize.spec.ts`.
- Modificado: `app.routes.ts` (una ruta), `radio-group.{ts,html}` + su spec + `radio-group.model.ts` (variante `card`), `features/contact/` (solo imports tras la extracción), `navbar.const.ts`, `footer.const.ts` y sus specs, `public/i18n/es.json` y `en.json` (bloques `customize.*`, `nav.customize`, `footer.links.customize`, `seo.customize`), `public/sitemap.xml`, `e2e/routes.ts`, `scripts/check-ssr.mjs`.
- **En serie** (conflictos de fusión): `app.routes.ts`, `public/i18n/*.json`. `openspec/ROADMAP.md` se actualiza al archivar, no antes.
- No se toca `angular.json`, `tsconfig*`, `eslint.config.*`, `.gitignore`, dependencias, `src/tailwind.css` ni el servidor.
