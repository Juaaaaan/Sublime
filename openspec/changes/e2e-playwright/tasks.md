# Tasks

## 1. Herramienta

- [x] 1.1 Añadir `@playwright/test` como dependencia de desarrollo. **No ejecutes `npx playwright install` sin argumentos**: descargaría los tres navegadores (500 MB - 1 GB) en una máquina con 1,4 GB libres. Verificación: `package.json` lo declara y `node_modules/@playwright` existe, sin que aparezcan navegadores nuevos en `~/Library/Caches/ms-playwright`.
- [x] 1.2 `playwright.config.ts` con `channel: 'chrome'` (D-1) y un `webServer` que levante `npm run serve:ssr:Sublime` (D-2), con `reuseExistingServer` en local. Verificación: `npx playwright test --list` enumera los casos sin arrancar navegador.
- [x] 1.3 Script `test:e2e` en `package.json`, y las salidas de Playwright en `.gitignore` (informe, capturas, rastros). **No lo metas en el pre-commit**: necesita un build previo, igual que `test:ssr`. Verificación: `npm run test:e2e` arranca, y `git status` sigue limpio tras ejecutarlo.

## 2. Comprobaciones que cierran lo pendiente

- [x] 2.1 Consola e hidratación en las 5 rutas, **sobre un build de desarrollo** (D-3): los avisos NG0500 y NG0505 no existen en producción, así que hacerlo contra el build de producción daría un verde que no significa nada. Si el build de desarrollo no cabe en disco, la prueba debe **fallar con un mensaje claro**, nunca saltarse sola. Verificación: lista de avisos por ruta, o la constatación de que no hay ninguno.
- [x] 2.2 Recorrido con teclado de cabecera y pie: todos los enlaces y controles alcanzables con Tab, en orden coherente con el visual, y el indicador de foco perceptible. Incluye el menú pequeño y el selector de idioma. Verificación: el recorrido completo con la lista de elementos enfocados en orden.
- [x] 2.3 Persistencia del idioma con una **recarga real**: elegir idioma, `page.reload()`, y comprobar que se mantiene. Hasta ahora solo se simulaba con un segundo arranque del servicio. Verificación: el caso en verde.
- [x] 2.4 Captura de página completa de las 5 rutas a 1280px, en una carpeta ignorada por git. Verificación: los 5 ficheros existen y se pueden abrir.

## 3. Cierre de lo que arrastran otros changes

- [x] 3.1 Hallazgos de la primera ejecución, **anotados y no arreglados** (D-4):

  | Hallazgo | Evidencia | Destino |
  | --- | --- | --- |
  | **Error de hidratación `NG0500` en `/contacto`**: «Angular expected a text node but the node was not found», en el `<textarea id="contact-message">`. Solo esa ruta; las otras 4 limpias. Reproducido con locale `en-US` y `es-ES`, así que **no** lo causa el cambio de idioma | `npm run build:dev` + `npm run test:e2e` | Primitivo `app-text-area`, del change 1 ya archivado. **Necesita change propio** |
  | **La tarjeta bento del home se enfoca pero no se puede activar con teclado**: `category-tabs.html:32` es un `<div [routerLink]>`, que `RouterLink` hace enfocable sin darle rol de enlace. Con Tab recibe foco, con Enter no pasa nada, con ratón navega a `/stock?categoria=…`. Incumple WCAG 2.1.1 | Comprobado con `page.keyboard.press('Enter')` frente a `click()` | Change 3 `home-redesign` |
  | **El selector de idioma es invisible**: los dos chips renderizan texto blanco (`rgb(255,255,255)`) sobre `#f3f5eb` — contraste **1,03:1**— y ninguno de los dos aparece como seleccionado, los dos llevan el fondo del estado inactivo. Visible en la captura de cualquier ruta | `e2e-results/screens/*.png` y medida de `getComputedStyle` sobre los chips | Change 2 `layout-navbar-footer`, que sigue abierto |
  | **Las capturas de pagina completa salian en blanco por debajo del pliegue**: `appScrollReveal` deja el contenido a opacidad 0 hasta que entra en el viewport, y una captura directa nunca lo hace intersecar. Parecian tres secciones vacias en la portada cuando habia tres tarjetas con sus imagenes. Corregido **en este change**: la captura recorre la pagina antes de disparar | `e2e/screenshots.spec.ts` | Arreglado aqui |
  | **Fotos de producto de relleno y una rota**: picsum devuelve montañas y un reloj para piezas de joyeria, y una imagen con URL firmada de Supabase caducada sale como recuadro vacio con su texto alternativo | Captura de la portada | Decision D8 (fotos reales) y change 4 `catalog-data-model` |
  | **El sitio no tiene landmark de banner**: la cabecera es un `<nav>` suelto, no hay ningún `<header>` en la página | `grep` de landmarks sobre el prerender | Change 2 `layout-navbar-footer`, que sigue abierto |

  Verificación: todos reproducibles con los comandos indicados.
- [x] 3.2 Comprobaciones que arrastraban otros changes, actualizadas con la evidencia:
  - **`ssr-allowed-hosts` 4.2 (hidratación)**: ya es observable. Resultado: 4 rutas limpias y **un error real en `/contacto`** (ver 3.1).
  - **`ui-primitives-sublime` 7.3 (comparación visual)**: hay capturas de página completa de las 5 rutas en `e2e-results/screens/`. La comparación con Figma sigue siendo un juicio humano; lo que faltaba era poder ver la página montada.
  - **`layout-navbar-footer` 7.1 y 7.2**: el recorrido con teclado alcanza los 5 enlaces de la cabecera, el selector de idioma, el carrito y los 5 del pie, en orden coherente, con contorno de foco visible; y la elección de idioma **sobrevive a una recarga real**, no solo a un reinicio del servicio.

  Los changes archivados **no se reabren**: la evidencia queda aquí y en el informe de cierre.
- [x] 4.1 Puerta completa, con `dist/` de producción: `npm run lint` verde; `npm run lint:tokens` `ok (95 ficheros, 122 tokens)`; `npm run test:coverage` **448 SUCCESS** sin violación de umbral; `npm run build` 5 rutas prerenderizadas; `npm run test:ssr` verde; `npm run test:e2e` **13 passed**. La hidratación va en `test:e2e:hydration`, que exige `build:dev`: dejarla en la puerta diaria la habría puesto en rojo permanente, y una puerta siempre roja se deja de leer.
- [x] 4.2 Disco: **no se ha descargado ningún navegador** — la caché de Playwright sigue en 25 MB, los mismos restos que había antes. Espacio libre: 1,4 GB al empezar → 698 MB al terminar, consumidos por el paquete npm (~50 MB) y, sobre todo, por tener a la vez el build de desarrollo y el de producción más las capturas. **Queda poco margen**: conviene liberar disco antes del siguiente change.
