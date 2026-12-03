# Proposal

## Why

Tres comprobaciones del roadmap llevan abiertas desde el primer change **por la misma razón: ninguna sesión tiene navegador**.

| Pendiente | Origen | Qué falta |
| --- | --- | --- |
| Avisos de hidratación en las 5 rutas | `2026-11-22-ssr-allowed-hosts`, tarea 4.2 | Los avisos de Angular (NG0500, NG0505) son de modo desarrollo y salen por la consola del **navegador** |
| Comparación visual contra Figma | `2026-11-22-ui-primitives-sublime`, tarea 7.3 | Nadie ha visto la página montada; solo se compararon valores y capturas del diseño |
| Recorrido con teclado y foco visible | `layout-navbar-footer`, tareas 7.1 y 7.2 | Requiere pulsar Tab de verdad |

No es una laguna puntual: **se acumula**. Los changes 15 (`mobile-responsive-pass`) y 16 (`seo-a11y-polish`) consisten enteramente en comprobaciones que hoy no se pueden hacer, y cada change de página añade su propia verificación visual pendiente.

Hay además una clase de fallo que solo se ve en navegador, y en este rediseño ya ha aparecido dos veces. La última, en el change 2: el título del documento pasaba sus cinco tests y salía mal en el HTML prerenderizado, porque el entorno de pruebas precarga los idiomas y el prerender no. Un test unitario que corre en un navegador sin servidor no puede detectar eso.

## What Changes

- Se añade **Playwright** como dependencia de desarrollo, configurado para usar el **Chrome ya instalado** (`channel: 'chrome'`): no descarga navegadores. Es una decisión de espacio —quedan 1,4 GB libres— y está documentada como tal, con su coste.
- `playwright.config.ts` con un servidor web que levanta el SSR construido, de modo que las pruebas se ejecuten contra lo que realmente se sirve y no contra `ng serve`.
- Script `npm run test:e2e`.
- Un primer conjunto de pruebas que cierra lo que está pendiente:
  - **hidratación**: cargar las 5 rutas y afirmar que la consola no trae errores ni avisos de hidratación;
  - **teclado**: recorrer la cabecera y el pie con Tab, comprobando que todos los controles son alcanzables y que el foco se ve;
  - **idioma**: elegir un idioma, recargar, y comprobar que se mantiene — lo que hasta ahora solo se simulaba con un segundo arranque del servicio;
  - **capturas** de las 5 rutas, para la comparación visual.
- Se documenta en `CLAUDE.md` cuándo usar cada puerta: `test` para unidades, `test:ssr` para el render de servidor y `test:e2e` para lo que solo se ve en un navegador.

## Capabilities

### New Capabilities

- `browser-verification`: qué debe poder comprobarse en un navegador real antes de dar por terminado un change — ausencia de errores de consola e hidratación, operabilidad con teclado, y persistencia de las preferencias entre recargas.

### Modified Capabilities

Ninguna. No cambia el comportamiento del producto: añade una forma de comprobarlo.

## Non-goals

- **No se arregla nada de lo que estas pruebas descubran.** Si aparecen avisos de hidratación o problemas de teclado, se anotan y se reparten entre los changes que corresponda. Mezclar la herramienta con los arreglos haría imposible revisar ninguna de las dos cosas.
- No se añade comparación automática de capturas contra Figma: las capturas se generan para mirarlas, no se comparan píxel a píxel. Un umbral de diferencia visual es otra discusión.
- No se instalan Firefox ni WebKit. Safari importa para una tienda, pero no caben hoy en disco; queda anotado.
- No se monta CI. El script se ejecuta a mano en la verificación de cada change.
- No se tocan los tests unitarios existentes ni `test:ssr`.

## Decisiones pendientes

- **Cobertura multi-navegador.** Con `channel: 'chrome'` solo se prueba Chrome. Para una tienda, Safari es relevante. Es cuestión de disco, no de código: cuando haya espacio, añadir WebKit son dos líneas de configuración y una descarga.

## Impact

- `package.json`: nueva dependencia de desarrollo y script `test:e2e`. **Es la primera vez que este rediseño añade una dependencia**; `ship-change.md` prohíbe actualizarlas, y por eso esto va como change propio y no dentro del change 2.
- `playwright.config.ts` y una carpeta `e2e/` nuevos.
- `.gitignore`: salidas de Playwright (informes, capturas, rastros).
- `CLAUDE.md`: cuándo usar cada puerta de verificación.
- Los tres changes con comprobaciones abiertas: se cierran con evidencia o se anota lo que siga sin poder comprobarse.
- Sin frames de Figma: no hay interfaz en este change.
