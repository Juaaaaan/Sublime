# Tasks

## 1. Herramienta

- [ ] 1.1 Añadir `@playwright/test` como dependencia de desarrollo. **No ejecutes `npx playwright install` sin argumentos**: descargaría los tres navegadores (500 MB - 1 GB) en una máquina con 1,4 GB libres. Verificación: `package.json` lo declara y `node_modules/@playwright` existe, sin que aparezcan navegadores nuevos en `~/Library/Caches/ms-playwright`.
- [ ] 1.2 `playwright.config.ts` con `channel: 'chrome'` (D-1) y un `webServer` que levante `npm run serve:ssr:Sublime` (D-2), con `reuseExistingServer` en local. Verificación: `npx playwright test --list` enumera los casos sin arrancar navegador.
- [ ] 1.3 Script `test:e2e` en `package.json`, y las salidas de Playwright en `.gitignore` (informe, capturas, rastros). **No lo metas en el pre-commit**: necesita un build previo, igual que `test:ssr`. Verificación: `npm run test:e2e` arranca, y `git status` sigue limpio tras ejecutarlo.

## 2. Comprobaciones que cierran lo pendiente

- [ ] 2.1 Consola e hidratación en las 5 rutas, **sobre un build de desarrollo** (D-3): los avisos NG0500 y NG0505 no existen en producción, así que hacerlo contra el build de producción daría un verde que no significa nada. Si el build de desarrollo no cabe en disco, la prueba debe **fallar con un mensaje claro**, nunca saltarse sola. Verificación: lista de avisos por ruta, o la constatación de que no hay ninguno.
- [ ] 2.2 Recorrido con teclado de cabecera y pie: todos los enlaces y controles alcanzables con Tab, en orden coherente con el visual, y el indicador de foco perceptible. Incluye el menú pequeño y el selector de idioma. Verificación: el recorrido completo con la lista de elementos enfocados en orden.
- [ ] 2.3 Persistencia del idioma con una **recarga real**: elegir idioma, `page.reload()`, y comprobar que se mantiene. Hasta ahora solo se simulaba con un segundo arranque del servicio. Verificación: el caso en verde.
- [ ] 2.4 Captura de página completa de las 5 rutas a 1280px, en una carpeta ignorada por git. Verificación: los 5 ficheros existen y se pueden abrir.

## 3. Cierre de lo que arrastran otros changes

- [ ] 3.1 Ejecutar las comprobaciones y **anotar los hallazgos sin arreglarlos** (D-4). Repartirlos: avisos de hidratación → al change de quien los cause; problemas de teclado → change 16 o el de su página; desvíos visuales → el change de su página. Verificación: lista de hallazgos con su destino.
- [ ] 3.2 Actualizar con la evidencia obtenida las tres comprobaciones que quedaron abiertas: tarea 4.2 de `2026-11-22-ssr-allowed-hosts`, tarea 7.3 de `2026-11-22-ui-primitives-sublime` y tareas 7.1 y 7.2 de `layout-navbar-footer`. Donde siga sin poder comprobarse algo, decirlo. **No reabrir los changes archivados**: añadir una nota, como se hizo con la 7.2. Verificación: las cuatro tareas reflejan lo que de verdad se comprobó.
- [ ] 3.3 En `CLAUDE.md`, documentar cuándo usar cada puerta: `test` para unidades, `test:ssr` para el render de servidor, `test:e2e` para lo que solo se ve en navegador, y que las dos últimas necesitan `npm run build`. Verificación: la nota existe y nombra los tres comandos.

## 4. Verificación de integración

- [ ] 4.1 Puerta completa: `npm run lint`, `npm run lint:tokens`, `npm run test:coverage`, `npm run build`, `npm run test:ssr` y `npm run test:e2e` en verde. Verificación: los seis con código 0.
- [ ] 4.2 Confirmar que el disco aguanta: comprobar el espacio libre antes y después, y que no se han descargado navegadores. Verificación: salida de `df -h /` y del tamaño de la caché de Playwright.
