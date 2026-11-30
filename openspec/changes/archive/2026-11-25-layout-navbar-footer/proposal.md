# Proposal

## Why

La cabecera y el pie actuales son de la maqueta anterior y no se parecen al diseño aprobado: el logo es la palabra «Sublime» en cursiva (`navbar.html:6`), el menú tiene 5 enlaces que no coinciden con los del Figma, y el pie es una fila con tres enlaces frente a la rejilla de tres columnas del nodo `3:285`.

Además arrastran tres fallos de los que nadie se ha dado cuenta porque no rompen nada visiblemente:

1. **El menú no está traducido.** `navbar.ts` ni siquiera importa `TranslocoPipe`: las etiquetas están escritas a mano en `navbar.const.ts:4-8`, igual que los `aria-label` «Carrito de compra» y «Abrir menú» (`navbar.html:26,48`). Las 4 claves `nav.*` que sí existen en los ficheros de i18n (`shop`, `about`, `contact`, `cart`) son **código muerto**: ninguna se usa y ninguna corresponde a un enlace real.
2. **Dos enlaces llevan a una página que no existe.** `/personaliza` se enlaza desde el menú (`navbar.const.ts:6`) y desde el pie (`footer.html:23`), pero no hay ruta: cae en el comodín y **redirige en silencio a la portada**. La página es el change 8.
3. **El carrito no tiene contador.** `CartService.itemCount` existe desde siempre (`cart.service.ts:14-16`) y **nadie lo consume**: el icono de la cabecera no dice cuántas piezas llevas.

Y hay una decisión nueva que aterriza aquí: el sitio es **bilingüe es/en** (D2), pero **no hay selector de idioma en ninguna parte** y el Figma tampoco lo dibuja. Hoy `LangDetectorService` adivina el idioma del navegador en cada arranque y **no guarda la elección**, así que ni siquiera habría dónde recordar una preferencia.

## What Changes

**Cabecera** (nodo `3:329`)

- Logo de dos líneas: `SUBLIME CRAFT ART` 24px SemiBold `tracking-h2` sobre `ESTUDIO BOTÁNICO` 12px ExtraBold `tracking-eyebrow` en `text-secondary`, sustituyendo la palabra en cursiva.
- Menú con los enlaces del diseño **que tienen página**: Home, Colecciones, Cuidados y Tiempos, Stock y Contacto. Joyería, Tote Bags y Talleres entran en los changes 5, 13 y 12, cada uno añadiendo su enlace. **BREAKING**: desaparece el enlace a `/personaliza`, que hoy redirige a la portada; vuelve con el change 8.
- Todas las etiquetas y los `aria-label` por Transloco, con claves nuevas. Las 4 claves `nav.*` muertas se sustituyen por las que corresponden a los enlaces reales.
- **Contador de carrito** sobre el icono, alimentado por `CartService.itemCount`, anunciado de forma accesible.
- **Selector de idioma ES/EN** junto a los iconos de cuenta y carrito. No está en el Figma: se añade porque el sitio es bilingüe y sin él no hay forma de cambiar de idioma.
- Menú móvil con `aria-expanded` y `aria-controls`, que hoy no tiene, y `aria-label` que cambia entre abrir y cerrar.

**Pie** (nodo `3:285`)

- Rejilla de 12 columnas repartida 5/4/3: manifiesto de marca, «Colecciones & Servicios» y «Conexión» con el enlace a Instagram `@sublimecraftart`.
- Fila inferior con copyright y aviso de derechos, usando `footer.rights`, que **existía desde siempre y no usaba nadie**. `footer.privacy` y `footer.terms` **se quedan sin usar a propósito**: apuntan a la política de envíos, que es el change 14, y el requisito de este change dice que una sección sin página no aparece «ni como enlace inactivo ni como texto que lo aparente». Se corrigió durante la implementación; esta frase prometía lo contrario.
- Igual que en la cabecera, solo se enlaza a páginas existentes.
- `footer.ts` pasa a `OnPush` y pierde el `standalone: true` redundante, las dos deudas que el roadmap tenía asignadas a este change.

**Idioma**

- **BREAKING**: `defaultLang` pasa de `en` a `es`, en `app.config.ts` y también en `transloco.const.ts`, que hoy fija `en` para los tests. Si solo se cambiara uno, la aplicación y sus specs arrancarían en idiomas distintos.
- La preferencia elegida **se persiste** y tiene prioridad sobre la detección del navegador. Hoy no se guarda nada, así que cambiar de idioma duraría hasta la siguiente recarga.
- Orden de precedencia: preferencia guardada → idioma del navegador o de la cabecera `accept-language` → `es`.

**Rutas**

- No se crean páginas nuevas. Sí se añade `title` a las rutas existentes, que hoy no tienen ninguno: con el menú traducido, el título del documento es lo único que sigue en blanco.

## Capabilities

### New Capabilities

- `site-navigation`: comportamiento observable de la cabecera y el pie como navegación del sitio — qué enlaces se muestran, cómo se marca la sección activa, el contador del carrito, el menú móvil, y la elección y persistencia del idioma.

### Modified Capabilities

Ninguna. Los 6 specs publicados describen primitivos, el carrito, la tarjeta de producto, la página de stock, la directiva de revelado y el servidor; ninguno habla de la navegación.

## Non-goals

- No se crean las páginas de joyería, tote bags, talleres, personaliza, carrito ni política de envíos: son los changes 5, 7, 8, 12, 13 y 14. Cada uno añadirá su enlace al menú o al pie en su propio change.
- No se traduce contenido de páginas: este change solo toca los textos de navegación. Que el H1 de Contacto siga diciendo «Let's connect» en una página en español es otro asunto, anotado en el roadmap.
- No se rediseña el cajón del carrito: sigue siendo el acceso al carrito hasta el change 7.
- No se toca el responsive más allá de lo que ya hace el menú móvil actual: el pase de móvil es el change 15.
- No se añade librería de iconos. Los iconos siguen siendo SVG en línea, como hoy.
- No se actualizan dependencias.

## Decisiones pendientes

- **~~D2~~ resuelta**: sitio bilingüe es/en, idioma por defecto `es`, selector en la cabecera. Registrada en el roadmap.
- **Dónde se persiste el idioma.** Propongo `localStorage`, con guarda de plataforma por SSR. Una cookie permitiría al servidor renderizar ya en el idioma correcto y evitar un parpadeo en la primera carga, pero obliga a tocar `server.ts` y a decidir sobre consentimiento. Lo decido en `design.md` salvo que prefieras otra cosa.
- **Textos del pie en inglés.** El manifiesto de marca y los títulos de columna solo existen en español, en el Figma. Las claves nuevas se crearán en los dos ficheros, pero **no me voy a inventar la traducción de marketing**: donde no haya original en inglés lo marcaré para que lo escriba la clienta.

## Impact

- **Componentes**: `shared/components/layout/navbar/` y `.../footer/` (plantilla, clase y specs), `shared/consts/nav/navbar.const.ts`, `shared/models/nav/nav.model.ts` (necesita un campo de clave de traducción, hoy solo tiene `label` y `route`).
- **Idioma**: `app.config.ts:35` (`defaultLang`), `consts/translations/transloco.const.ts:9`, `core/services/lang-detector/` (precedencia y persistencia), y un componente nuevo de selector.
- **i18n**: `public/i18n/es.json` y `en.json` — se sustituyen las 4 claves `nav.*` muertas por las de los enlaces reales, se añaden las del pie y las del selector, y se empiezan a usar `footer.rights`, `footer.privacy` y `footer.terms`.
- **Carrito**: se consume `CartService.itemCount`, sin tocar el servicio.
- **Rutas**: `app.routes.ts`, solo para añadir `title`.
- **Tests**: `navbar.spec.ts` (11 casos), `footer.spec.ts` (7) y `layout.spec.ts` (8) se amplían. `layout.spec.ts` usa los componentes reales sin stubs, así que cualquier cambio de API de la cabecera lo rompe.
- **Frames de Figma**: `3:329` «Header» (nodos `3:331`-`3:354`) y `3:285` «Footer» (nodos `3:286`-`3:328`), ambos del frame `3:2` «WEB Home».
