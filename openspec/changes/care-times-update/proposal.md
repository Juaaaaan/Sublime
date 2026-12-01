# Proposal

## Why

`/cuidados` es hoy una cabecera genérica (`IntroPageSection` con un `<h2>`, **cero `<h1>`**) y dos tarjetas en inglés puro: «Fabrication time» (3-5 días) y «Drying & Curing» (48 h). Están **escritas en el marcado, sin Transloco**, con `rc-paintbrush.png`, `rc-wind.png` y `rc-fireworks.png` como iconos, `m-12` y `w-4/8` (una fracción que Tailwind no emite) en vez de tokens. La página se llama «Cuidados y envíos» en el SEO (`seo.care`) y no dice una palabra de cómo cuidar una joya ni de cuánto tarda el envío: solo tiene los dos primeros pasos de fabricación.

El diseño WEB de la página (fila 9 del roadmap) la convierte en lo que su título promete: **cuánto tarda cada línea de producto, cómo se cuida cada una, y cómo y cuándo llega el pedido**. Es también la página que, junto con el carrito, alimentará la política de envíos y devoluciones del change 14.

## What Changes

La página se **reescribe** contra la pantalla WEB, en cuatro bloques (más una cabecera):

1. **Cabecera** con un único `<h1>`, una etiqueta y una entradilla.
2. **Banda de tres valores** (elaboración única, tiempos naturales, mimo en el envío), **una sola vez**: el frame la repite idéntica al final de la página (D-2).
3. **Tres líneas de producto**, cada una una tarjeta de dos columnas (4/8 desde `lg`): a la izquierda qué es y **cuánto tarda en fabricarse**; a la derecha **cuatro consejos de cuidado** y un consejo final. Líneas: joyería en resina, alambre y fornituras, tote bags. Se generan desde **una lista de datos** (`consts/`), no se repite el marcado tres veces (D-3).
4. **Envío y empaquetado**, sección oscura (`deep-moss`): dos tarjetas (envío a la península con plazo y tarifa; entrega en mano) y una fila de piezas personalizadas y devoluciones.

Y con ello:

- Todo el texto de la página por Transloco, en `es.json` y `en.json` con el **mismo conjunto de claves**. Se retiran `care.title_section.*` y las dos tarjetas en inglés.
- Se retira `HealthCards` (y su spec) y el uso de `IntroPageSection` en esta página; `IntroPageSection` se queda para el resto de páginas.
- Los iconos Material del frame pasan a **SVG en línea decorativos** en un componente local (`care-icon`), como ya hacen `guarantees.const.ts` y el contacto (D-5). Se conservan los que informan (18) y se descartan los repetidos.
- **Textos del frame que el negocio no respalda se reescriben o se recortan** al implementarlos, y se anotan (D-9): material «biodegradable» y «algodón orgánico», «baños nobles» y «latón» (el negocio es resina y acero inoxidable), «la bolsita de tela que te envío» y la lista de pueblos de la entrega en mano.

## Capabilities

### New Capabilities
- `care-page`: qué debe contar `/cuidados` —tiempos de fabricación por línea, cuidados por línea, plazos y modalidades de envío, devoluciones de piezas personalizadas—, con qué estructura de encabezados, y qué no debe afirmar ni ofrecer (controles que no hacen nada, afirmaciones sin confirmar).

### Modified Capabilities
<!-- Ninguna: no se toca ningún primitivo. Si al medir en la tarea 0.1 falta un token (un
     radio de 16px, un ancho), se añade a `src/tailwind.css` y se anota en el roadmap como
     cualquier token nuevo; `ui-primitives` no cambia por ello. -->

## Frames

- Pantalla de Stitch **`67ff104bf45a45a0ae64d1a9a53cb1e6`**, «**WEB** Cuidados y Tiempos» (2560 de ancho, 6990 de alto), confirmada por el usuario como la pantalla WEB de esta página. Frame de Figma equivalente del roadmap: **`3:356`**, «WEB Cuidados y Tiempos».
- **Fuente de las medidas**: el HTML de la pantalla (`<main>` y el modal) con su `tailwind.config`. Los subagentes no pueden abrir Stitch, así que lo que hace falta de él está **copiado en `design.md`**, hijo por hijo.
- Solo se implementa `<main>`: la cabecera y el pie del frame los da nuestro layout.

## Non-goals

- **El modal «Políticas del Taller, Envíos y Devoluciones» y la página de políticas** (change 14, `policy-returns-page`). El botón «Ver Políticas Completas» **no se implementa** (D-4); el change 14 lo añadirá apuntando a su página, y el texto legal del modal **no se publica aquí**.
- **El botón «Descargar Guía en PDF»**, que en el frame solo llama a `window.print()` (D-6).
- **El segundo bloque de tres valores** del final de la página (D-2).
- **Ningún cálculo de envío**: la tarifa de 3,99 € y el umbral de 45 € se muestran como texto de la página. El carrito (change 7) tendrá su propia fuente y los unificará (ver Decisiones pendientes).
- **Supabase**: ninguna tabla ni consulta. El agente `data` no interviene.
- **Ninguna librería de iconos**, ni fuente de iconos (D-5).
- **Fotos**: el frame no lleva ninguna imagen de contenido, así que no hay marcador de D8 aquí.
- Revisión móvil completa (change 15): la página apila en pantallas estrechas y se comprueba a 390px, pero la pasada móvil es de otro change.
- Los tokens de `src/tailwind.css`: no se prevé añadir ninguno (se comprueba en la tarea 0.1).

## Decisiones pendientes

Dependen de la clienta; **no se resuelven en este change** y no se inventan. Cada una tiene un valor por defecto, que es el que se implementa si nadie dice lo contrario:

| # | Decisión | Por defecto |
| --- | --- | --- |
| P-1 | **Plazos de fabricación**: joyería en resina 3-5 días laborables, alambre 2-4, tote bags 2-3 (hasta 7 «según disponibilidad» (es; antes «técnica», igualado con el inglés)) y «curado de 48 h» | Se muestran los del frame, **como datos** en `consts/` (cambiar uno es una línea). Marcados como sin verificar |
| P-2 | **Plazo de envío** a la península: 24-72 h «estándar o urgente» | Se muestra, sin las palabras «estándar o urgente» (D-9): hoy `shipping.*` del carrito habla de correo ordinario y certificado, y las dos cosas no coinciden |
| P-3 | **Tarifa**: 3,99 € y envío gratis desde 45 € | Se muestra. Coincide con la fila 7 del roadmap («envío 3,99 € (gratis desde 45 €)»), que sí viene de la clienta. Change 7 lo lleva a una fuente común |
| P-4 | **Entrega en mano**: ¿en qué municipios? El frame dice «Sureste de Madrid: Perales de Tajuña, Tielmes, Morata de Tajuña y Arganda del Rey» | **No se publica ningún municipio ni región** hasta que Ester los dé: `/contacto` retiró «Madrid, Spain» por lo mismo y la portada no afirma ubicación. La tarjeta existe (la modalidad `shipping.pickup` ya está en el sitio) con texto neutro, y la lista de municipios es un dato vacío en `consts/` (D-9) |
| P-5 | **Devoluciones**: 14 días naturales en piezas de catálogo, aviso de daños en 24-48 h, piezas personalizadas sin devolución | **Solo se muestra «las piezas personalizadas no admiten devolución, salvo desperfecto en el transporte»**, que es lo que el frame pone en la página. Los 14 días y las 24-48 h viven únicamente en el modal y se quedan para el change 14 |
| P-6 | **Qué líneas vende la tienda**: el frame trae «Alambrismo & Fornituras» con «Hilo de metal, acero, latón y baños nobles». El negocio es resina UV, resina epoxi y acero inoxidable, tote bags DTF y talleres | Se implementa la tarjeta con la **estructura** del frame y el texto recortado a lo verificable («Acero inoxidable»); si Ester no vende alambre, se retira la tarjeta quitando una entrada de la lista de datos |
| P-7 | **Seguimiento incluido en cada envío**, **empaquetado «100 % biodegradable»**, **«algodón orgánico»**, **bolsita de tela en cada pieza** | No se afirman (D-9). Si Ester confirma alguna, se añade a la cadena |
| P-8 | **Voz de marca**: el frame habla en primera persona («Elaboro cada una de mis piezas… en mi taller», «Consejo de mi taller», «te doy solución inmediata») | Se pasa a voz de tienda («Cada pieza se elabora a mano», «Consejo del taller») hasta que Ester decida. Mismo criterio que la entradilla del hero de la portada |

## Texto pendiente de revisión

Toda cadena nueva o copiada del frame es **texto escrito por la IA de Stitch**, no por Ester (decisión del 2026-11-25). Entra en la tabla «texto de marca escrito por máquina» de `openspec/ROADMAP.md` **al archivar** (esa tabla se edita en serie con otras ramas; no antes). Claves, en es y en:

| Clave | Qué es y qué se hizo con el texto del frame |
| --- | --- |
| `care.hero.lead_times` (nueva tras design-qa) | «Plazos orientativos: empiezan a contar cuando hablamos y confirmas el pago». Ancla de los plazos de P-1, que nadie ha verificado; texto nuestro, no del frame |
| `care.hero.eyebrow`, `care.hero.title`, `care.hero.intro` | Cabecera. El frame: «Hecho con calma y dedicación», «Cuidados & Tiempos de Creación» y una entradilla **en primera persona** que promete «mis recomendaciones». Pasa a voz de tienda |
| `care.highlights.title` (nueva, solo lectores de pantalla), `care.highlights.craft.*`, `care.highlights.time.*`, `care.highlights.pack.*` | Banda de tres valores. «Mimo en el envío» decía «Empaquetado **biodegradable** y protegido, listo para regalar»: se quita «biodegradable» (P-7). «Sin producción en serie» es la misma afirmación sin verificar que las cifras de la portada |
| `care.lines.time_label`, `care.lines.unit`, `care.lines.tip_label` | Etiquetas comunes: «Tiempo de fabricación», «días laborables», «Consejo del taller» (el frame: «Consejo de mi taller») |
| `care.lines.resin.*` | Joyería en resina: insignia, título, subtítulo, descripción, detalle de curado, título de cuidados y consejo final. «Curado químico de 48 h» es **un dato de proceso sin verificar** (P-1). El consejo final del frame decía «la bolsita individual de tela que **te envío**»: afirma un contenido del paquete, se reescribe sin él (P-7) |
| `care.lines.resin.tips.sun.*`, `.chemicals.*`, `.water.*`, `.cleaning.*` | Cuatro consejos. Consejo genérico de cuidado de joyería de resina; **sin verificar por Ester** |
| `care.lines.wire.*` y `care.lines.wire.tips.pull.*`, `.sleep.*`, `.humidity.*`, `.polish.*` | Alambre y fornituras. **Texto recortado a lo verificable** (P-6): el subtítulo del frame nombra «latón» y «baños nobles». Si la línea no existe, desaparece entera |
| `care.lines.totes.*` y `care.lines.totes.tips.inside_out.*`, `.detergent.*`, `.air_dry.*`, `.iron.*` | Tote bags. «Algodón orgánico» pasa a «algodón» (P-7). «Hasta 7 días laborables según disponibilidad técnica» es un plazo sin verificar (P-1). Los consejos de lavado (30 °C, sin lejía, plancha del revés) son los habituales del estampado DTF; sin verificar por Ester |
| `care.shipping.eyebrow`, `.title`, `.intro` | Cabecera oscura. El frame decía «envoltorio 100 % biodegradable» (P-7): se quita |
| `care.shipping.mainland.*` | España peninsular: plazo, tarifa, descripción y pie. El frame decía «según modalidad (estándar o urgente)» y «Número de seguimiento incluido en cada envío» (P-2, P-7): se quitan |
| `care.shipping.hand.*` | Entrega en mano. **Tras design-qa: título «Entrega en mano» (sin «gratuita») y titular «A convenir» / «To be arranged» (sin «Sin coste»)**, porque sin zona confirmada no se promete gratuidad. Texto neutro, **sin municipios ni región** (P-4). «Coordinación previa directa por WhatsApp o mensaje» se conserva: es el procedimiento de toda la tienda (`/contacto`) |
| `care.shipping.returns.*` (**duda para Ester y el change 14**) | Frase «Las piezas personalizadas no admiten devolución, salvo desperfecto en el transporte»: **se puede leer como recorte de derechos del consumidor**. Pendiente de acotarla a desistimiento por piezas a medida y remitir a hablar con Ester. No se reescribe aquí. |
| `care.shipping.returns.*` | Piezas personalizadas y devoluciones. Solo la regla de piezas personalizadas (P-5). «Te doy solución inmediata» se quita: es una promesa de servicio en primera persona |
| ~~`care.title_section.*`~~ | **Se retiran**: cabecera genérica de la página anterior |
| ~~Modal «Políticas del Taller, Envíos y Devoluciones»~~ y ~~«Descargar Guía en PDF»~~ | **No implementados, a propósito** (D-4, D-6). Los 14 días de devolución, las 24-48 h de aviso por daños y la lista de municipios solo estaban en el modal |

## Impact

- `src/app/features/health-care/`: se reescribe `health-care.ts` y `health-care.html`; **se borra** `components/health-cards/`; **nuevos** `components/{care-icon,care-pill,care-highlights,craft-line,shipping-section}/` y `consts/`.
- `public/i18n/es.json` y `en.json`: bloque `care.*`. **Fichero en serie** con las demás ramas que tocan i18n.
- `scripts/check-ssr.mjs`: se añade `/cuidados` a las rutas con marcador (hoy no está). `e2e/`: un spec nuevo `care.spec.ts`; `layout.spec.ts` y `contrast.spec.ts` solo si hace falta reutilizar sus ayudas (ver tareas).
- `openspec/ROADMAP.md`: la fila 9 y la tabla de texto pendiente se actualizan **al archivar**, después del merge, como hizo el change de contacto. No se edita en este change de propuesta.
- No se toca `app.routes.ts` (la ruta y su `seo: 'care'` ya existen), `src/server.ts`, `environment` ni `angular.json`. `src/tailwind.css` solo si la tarea 0.1 encuentra un token que falta.
- `public/icons/rc-paintbrush.png` y `rc-wind.png` quedan **sin consumidor** al borrar `HealthCards` (`rc-fireworks.png` lo sigue usando `collections`). **No se borran** los ficheros: es limpieza de activos, no de esta página.
- Sin dependencias nuevas.
