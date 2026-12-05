# Tasks

## 1. Cabecera y menú

- [x] 1.1 Barra desde `xl`, marca compacta y selector de idioma en el menú por debajo de `sm`; specs y e2e que miden cajas a 320, 390, 768, 1024 y 1280 en es y en
  - Evidencia: cajas medidas en `e2e/header.spec.ts` a 320, 390, 639, 640, 768, 1024, 1279, 1280, 1440, 1536 y 1920 en es y en; capturas revisadas
- [x] 1.2 Menú: desplazamiento propio, bloqueo de scroll y cierre por Esc, clic fuera, navegación, foco y ancho de escritorio; specs y e2e con teclado y 667×375, sin errores de SSR ni hidratación
  - Evidencia: `e2e/header.spec.ts` (667×375, Esc, clic fuera, atrás, foco, 1280, cesta) y `test:e2e:hydration` 5/5; falta dispositivo real
- [x] 1.3 «Joyería» y «Talleres» en el menú; etiqueta única de cuidados en es y en; specs
  - Evidencia: specs de cabecera y pie; e2e compara la etiqueta de menú y pie en es y en
- [x] 1.4 Barra a 12 px si cabe a 1280 (es y en), medido; si no, dejar 10 y anotarlo
  - Evidencia: va a 12px con `tracking-label`; hueco marca-barra y barra-selector: es 37px a 1280 y 19px a 1536; en 84px y 66px; 7 enlaces en una línea

## 2. Márgenes y controles

- [x] 2.1 16 px por debajo de `md` en cabecera, pie, portada y páginas; actualizar pruebas de medidas; e2e que recorre todas las rutas a 390
  - Evidencia: `e2e/mobile.spec.ts` mide las 11 rutas a 320 y 390 (cabecera, contenido y pie a 16px); pines de 32/24 actualizados en unit y e2e; `test:e2e` 275 pasan
- [x] 2.2 44 px en enlaces del pie y del menú, enlaces sueltos de la portada y «Retirar» del panel; specs
  - Evidencia: `e2e/mobile.spec.ts` a 320, 390, 768, 1024 y 1279: pie, menú y enlaces de la portada con 44px sin solaparse; panel de la cesta 44×44 a 320, 390 y 1024; a 1280 el pie sigue compacto
- [x] 2.3 Zona de 44 px en chips accionables sin cambiar su dibujo ni solaparse; specs de `app-chip`, selector de idioma y filtros de `/joyeria`
  - Evidencia: `e2e/mobile.spec.ts`: chips de 24px, zona de 44px, `elementFromPoint` 8px arriba y abajo, filas de `/joyeria` sin solaparse; a 1280 sin zona extra; hidratación 5/5

## 3. Maquetas

- [x] 3.1 Mosaico de la portada sin recortes a 320, 390 y 768; quitar el `test.fail` de contraste a 390
  - Evidencia: `e2e/mobile.spec.ts`: antecabeza, título, descripción y rótulo dentro de su tarjeta a 320, 390 y 768; `test.fail` retirado y contraste calculado en `e2e/contrast.spec.ts` a 320, 390, 768 y 1280 sin pares bajo umbral; capturas revisadas
- [x] 3.2 Talleres a 320, garantías y destacados de cuidados a 768; e2e de anchos
  - Evidencia: `e2e/mobile.spec.ts`: campos de 224px a 320 y 294px a 390, envío en dos líneas; garantías y destacados apilados a 320 y 768; `e2e/care.spec.ts`, `e2e/layout.spec.ts` y specs unitarias actualizadas; delta `care-page`
- [x] 3.3 `/personaliza` (CTA y foto), foto del hero en tableta, columnas de tote bags; titulares móviles en portada y tote bags; actualizar pruebas
  - Evidencia: `e2e/mobile.spec.ts`: CTA de 44px en una línea a 390 en es y en (a 320 son dos: la etiqueta pide unos 260px y hay 206), fotos de 512×640 a 768, tote bags 1/2/3 columnas a 767/768/1023/1024, titulares ≤32px a 320 y 390; delta `tote-bags-page`

## 4. Verificación

- [x] 4.1 `openspec/ROADMAP.md`: fila 15, D9, D10, hallazgos móviles resueltos y comprobación pendiente en dispositivo real
  - Evidencia: `openspec/ROADMAP.md`: fila 15, D9, D10, hallazgos móviles, «Change 15: pendientes» (móvil real e iOS Safari) y corrección de la nota sobre la política en `main`
- [x] 4.2 Pasar `test:coverage` (80 % por fichero), `lint`, `lint:tokens`, `build`, `test:ssr`, `test:e2e` y `build:dev` + `test:e2e:hydration`; `graphify update .`
  - Evidencia: `test:coverage` 1343 en verde (líneas 99,85 %; ningún fichero del informe bajo 80 %), `lint`, `lint:tokens`, `build`, `test:ssr`, `test:e2e` 301 pasan, `build:dev` + `test:e2e:hydration` 5/5 y `graphify update .`; el paquete inicial sigue sobre el presupuesto (531,58 kB; change 16). Verificado después por `qa` (ver 5.4)

## 5. Correcciones de la ronda 1 (`design-qa`)

- [x] 5.1 Capa bajo el menú desplegado que consume la pulsación y solo lo cierra; specs, e2e táctil y de ratón sobre un enlace y escenario en `site-navigation`
  - Evidencia: specs de `app-navbar` y `e2e/header.spec.ts` a 390 y 768: toque y clic de ratón sobre el enlace a `/joyeria` cierran el menú sin cambiar dirección ni desplazamiento; el arrastre sobre la capa no desplaza; captura revisada
- [x] 5.2 Titulares del mosaico `text-h3 md:text-h2`; specs y e2e
  - Evidencia: spec de `CategoryTabs` (24 px bajo `md`, 32 desde ahí), `e2e/layout.spec.ts` y `e2e/mobile.spec.ts`
- [x] 5.3 Tarjeta con foto por debajo de `lg`: foto limpia arriba y texto sobre Deep Moss liso; comentarios de contraste corregidos; specs y e2e a 320, 390, 768 y 1023 en es y en
  - Evidencia: `e2e/mobile.spec.ts` a 320, 390, 768 y 1023 en es y en: foto 4/3 sin nada encima, texto debajo sin cortes, contraste 12,1:1; capturas revisadas. `test:coverage` 1346, `lint`, `lint:tokens`, `build`, `test:ssr`, `test:e2e` 337 y `test:e2e:hydration` 5/5
- [x] 5.4 Tarjeta de tote bags (sin foto) de `md` a `lg`: mide lo que su texto, sin estirarse hasta la de foto; comentario del velo corregido
  - Evidencia: spec de `CategoryTabs` a 768, 900 y 1023; `e2e/layout.spec.ts` a 800 y `e2e/mobile.spec.ts` a 320, 390, 768, 900 y 1023 en es y en (sin hueco sobre el texto, sin cortes, contraste 12,1:1); alturas 270/245/206 px en es (antes 507/565/618); 320, 390, 1024 y 1280 con medidas idénticas a las previas; capturas revisadas. `openspec validate --strict`, `test:coverage` 1347, `lint`, `lint:tokens`, `build`, `test:ssr`, `build:dev` + `test:e2e:hydration` 5/5 y `test:e2e` 349 en la segunda pasada (en la primera falló una vez `menu links are 44px targets at 768px`: mide sin esperar a que el menú se pinte; con `--repeat-each=10`, 2 de 50 a 390 y 1279; corregido en `bd82dc5` esperando los 9 enlaces: 510/510 repetidas, `test:e2e` 349/349 y 1347 unitarios)
