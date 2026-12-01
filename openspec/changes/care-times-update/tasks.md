# Tasks

> Un commit por **sección**, y cada uno deja lint y tests en verde (el pre-commit ejecuta `lint` y `test:coverage` completos). Ninguna tarea crea un test que falle a propósito hasta que otra lo arregle. Las medidas de `design.md` («Estructura y espaciado reales del frame») son la autoridad; los subagentes no pueden abrir Stitch.

## 0. Comprobar antes de construir

- [x] 0.1 **Compilar los supuestos de `design.md`** con un fichero de prueba dentro del proyecto (borrarlo después) y pegar la salida en el informe: `rounded-2xl` → 16px; `max-w-3xl` y `max-w-4xl` → 48rem y 56rem (no un `spacing`); `max-w-lead-lg` → 36rem; `bg-on-primary/10`, `border-on-primary/15`, `text-on-primary/70`, `bg-secondary-container/70`, `border-secondary-fixed`, `text-forest-mist/90` emiten CSS; `px-3.5`, `p-3.5`, `md:px-10`, `pb-24`, `mb-0.5` emiten; **y que `text-label-sm leading-relaxed` da un interlineado de 19,5px y no 12px** (riesgo 2: si el orden de la hoja deja ganar al token, la maquetación cambia). `npm run lint:tokens` pasa con todas. Si falta un token (`rounded-2xl`), se añade a `src/tailwind.css` y a `REQUIRED_TOKENS` en un commit propio, con su consumidor delante, y se anota. Verificación: salida pegada; sin tocar nada más hasta saberlo.
  - Salida de la compilación (spec temporal en Chrome, ya borrado):

    | Clase | Medida en Chrome |
    | --- | --- |
    | `rounded-2xl` | 16px |
    | `rounded` | 4px |
    | `max-w-3xl` / `max-w-4xl` / `max-w-lead-lg` | 768px / 896px / 576px |
    | `px-3.5` / `p-3.5` | 14px |
    | `pb-24` | 96px |
    | `mb-0.5` | 2px |
    | `md:px-10` | emite (0px en la ventana de Karma, por debajo de `md`) |
    | `text-label-sm` solo / `leading-relaxed` / `leading-normal` | interlineado 12px / **19,5px** / 18px (el riesgo 2 se resuelve: `leading-*` gana al token) |
    | `bg-on-primary/10`, `border-on-primary/15`, `text-on-primary/70`, `bg-secondary-container/70`, `border-secondary-fixed`, `text-forest-mist/90` | emiten CSS (colores oklab con alfa 0,1 / 0,15 / 0,7 / 0,7 / opaco / 0,9) |
    | `tracking-eyebrow` / `tracking-label` / `tracking-label-md` | 1,2px / 0,6px / 0,7px |

    `npm run lint:tokens` pasa con todas. No faltó ningún token; no se tocó `src/tailwind.css`. Los 16px de `rounded-2xl` los mide explícitamente `e2e/care.spec.ts` («envio: radio (rounded-2xl = 16)») y el spec unitario de `shipping-section`.

## 1. Datos, iconos y claves de i18n (sin maquetar)

- [x] 1.1 Crear `features/health-care/consts/care-lines.const.ts` (`CARE_LINES`: id, rango de días, `maxDaysNote`, cuatro consejos con `id` e icono; D-3) y `care-shipping.const.ts` (horas 24-72, tarifa 3,99, umbral 45, **`HAND_DELIVERY_TOWNS = []`**; D-8), con una función pura `careKey(...)` que construye las claves y `formatEuro(value, lang)` con `Intl.NumberFormat`. Verificación: un spec con tabla: tres líneas, cuatro consejos cada una, cada rango con `min < max`, `formatEuro(3.99, 'es')` y `(…, 'en')` con el símbolo y el separador de cada idioma, y `HAND_DELIVERY_TOWNS` **vacío** (un caso lo fija: si alguien lo rellena, tiene que cambiar el test a propósito). ≥80 % de cobertura.
- [x] 1.2 Crear `consts/care-icons.const.ts` (`CARE_ICONS`: los **18** de D-5, viewBox 24, trazo de 1,5, trazos de la familia Lucide) y el componente local `care-icon` (`OnPush`, `input.required`, `size`, `<svg aria-hidden="true" focusable="false">`, sin `<title>`). Verificación: spec que recorre los 18 ids y afirma `aria-hidden`, sin `<title>`, al menos un trazo por icono y que el tamaño sale de la entrada; muerde: quitando `aria-hidden` falla. **Abrir una captura con los 18 iconos juntos** (un caso de Playwright o una página de prueba local, no commiteada) y anotar cuáles se reconocen; el que no, se **omite** de la lista de consejos en vez de dejar un trazo irreconocible.
- [x] 1.3 Añadir las claves `care.*` a `public/i18n/es.json` y `en.json` con el **mismo conjunto** (D-3, D-8, D-9, D-11). Texto según `proposal.md` → «Texto pendiente de revisión» y las filas recortadas de D-9. **Las antiguas `care.title_section.*` se mantienen hasta la tarea 3.1** (la página las usa hasta entonces). Verificación: un spec de paridad (`care-keys.spec.ts`) recorre las claves que construyen `careKey` y los `*.const.ts` y afirma que existen en los dos idiomas, que los dos ficheros tienen **el mismo conjunto** bajo `care.*`, y que ninguna cadena de `care.*` contiene «biodegrad», «orgánic»/«organic», «hipoalerg»/«hypoallerg», «seguimiento»/«tracking» ni ningún municipio de P-4 (los casos de «Texto» de abajo, 4.1, los amplían). Muerde: una clave añadida solo en `es` rompe el test.

## 2. Componentes de la página

- [x] 2.1 `care-pill` (tres variantes `hero`, `line`, `shipping`, con constante de clases como `CALLOUT_CLASSES`; D-10) y `care-highlights` (la banda de tres valores: `<ul>` con `<h2 class="sr-only">`, `grid md:grid-cols-3 gap-6`, tarjeta `rounded-lg p-6 md:p-8`, iconos en cajas de 48×48 con los colores **traducidos** de `design.md` §2; D-2). Verificación: specs que **miden en el navegador** (iframes de 1280 y 480px, como el patrón de `craft-relaxation.spec.ts`): relleno de 14/6px en la etiqueta de cabecera y 12/4px en la de línea, radio de 12px, 12px/700 y tracking de 1,2px (hero y oscura) o 0,6px (línea), cajas de 48×48 con radio de 4px, tres columnas de 336px a 1280 y una columna a 480, y **un solo `h2`**, `sr-only`. Un caso afirma que no hay `sage-leaf` como fondo con texto blanco.
- [x] 2.2 `craft-line` (recibe una `CareLine`; D-3): tarjeta `rounded-lg` con rejilla `grid-cols-1 lg:grid-cols-12 gap-0`, columna izquierda 4 con la insignia, el `<h2>`, el subtítulo, la descripción y la caja de tiempo (cifra `text-h2 font-extrabold tracking-normal`, unidad, nota opcional, detalle), columna derecha 8 con el `<h3>` de cuidados, **una `<ul>` de cuatro consejos** (`md:grid-cols-2 gap-4`, `p-3.5`, icono de 18px con `mt-0.5`) y el consejo final. Verificación: spec con medidas en un iframe de 1280px (columnas de 372,7 y 745,3px **sobre el contenedor de 1120px**, filete a la derecha de la izquierda y no abajo, consejos en columnas de 332,7px, huecos de 12/4/12/24px del bloque de texto, caja de tiempo con 16px de relleno y hueco de 8px sobre el detalle) y en uno de 800px (columnas apiladas, consejos a dos columnas, filete abajo); y que la tercera línea pinta la nota «hasta 7 días» y las otras dos no. Muerde: con `lg:` cambiado por `md:` falla el caso de 800px.
- [x] 2.3 `shipping-section` (sección oscura: cabecera centrada con `max-w-lead-lg`, dos tarjetas `md:grid-cols-2 gap-6`, fila de devoluciones **sin botones**; D-4, D-6). Los importes salen de `formatEuro`; la tarjeta de entrega en mano pinta `HAND_DELIVERY_TOWNS` **solo si no está vacío** (texto con los municipios en `<strong>`, partido en dos claves antes y después de la lista, unidos con `Intl.ListFormat`). Verificación: spec con medidas a 1280 (sección de 1120px con 48px de relleno, contenido de 896px, tarjetas de 436px con 24px de relleno, fila de devoluciones con 20px de relleno y caja de 40×40) y a 480 (apilado); que las tarjetas y la fila son `<h3>`; que **no hay ningún `button`, `a` ni `role="dialog"`**; y que con `HAND_DELIVERY_TOWNS` rellenado en el test se pintan los municipios y con la lista vacía no se nombra ninguno. Muerde: añadir un `<button>` rompe el caso.

## 3. La página

- [x] 3.1 Reescribir `health-care.ts` y `health-care.html`: contenedor `max-w-content mx-auto pt-lg pb-24 px-sm sm:px-md md:px-10` (D-7), cabecera (`care-pill` hero, **`<h1>`** `text-h2 md:text-h1 font-extrabold`, entradilla con `max-w-3xl`), `care-highlights`, las tres `craft-line` desde `CARE_LINES` en un contenedor `space-y-6 md:space-y-16 mb-20`, y `shipping-section`. **Se borran** `components/health-cards/` (con su spec), el uso de `IntroPageSection` en esta página y las claves `care.title_section.*` de los dos idiomas; **no** se borran los PNG de `public/icons/`. Verificación: un spec de página afirma **un solo `h1`** y que el esquema de encabezados es el de D-11 (sin saltos), que no existe ningún `button`, `a`, `[role=dialog]` ni texto «PDF»/«Políticas completas»; cambiando de idioma, que el `h1` cambia; y, medido en un iframe de 1280px, las **distancias verticales entre bloques** de `design.md` (hero→banda 80, banda→líneas 64, líneas→envío 80, 64 entre tarjetas de línea) y la distancia cabecera→`h1` de 48px. Lint, tests y build en verde.
- [x] 3.2 Añadir `/cuidados` a `ROUTES` de `scripts/check-ssr.mjs`, con **dos marcadores de i18n de secciones distintas** (el `<h1>` y el título de la sección de envío, ninguno de un dato remoto). Hoy la ruta no está en el guard. Verificación: `npm run build && npm run test:ssr` en verde; y rojo si se cambia un marcador por una cadena que no existe.

## 4. Texto

- [x] 4.1 **Barrido de cadenas** como en el change de contacto: el comando (con `cwd` en `src/app/features/health-care`) no imprime nada sobre `.html` y `.ts` de componentes y `consts/` (cero cadenas de interfaz, `alt`, `aria-label`, `title`, ni texto en los `*.const.ts`), y **un spec de la página recorre el texto visible en los dos idiomas** afirmando: ninguna palabra de P-7 (`biodegrad`, `orgánic`/`organic`, `hipoalerg`/`hypoallerg`, `seguimiento`/`tracking`, `latón`/`brass`), ningún municipio de P-4 ni «Madrid», ninguna primera persona del singular de P-8 («mi taller», «mis piezas», «my workshop», «my pieces»), y que tras cambiar a inglés **ningún texto visible sigue en español**. Muerde: inyectar `<p>Hola mundo</p>`, `alt="Foto"` y «biodegradable» hace fallar cada caso; restaurado, pasa.

## 5. Verificación de integración

- [x] 5.1 **Caso de Playwright `e2e/care.spec.ts`**: la página **medida** en el navegador a **1280, 800 y 390px** contra `design.md` (columnas, huecos, relleno, tamaños y pesos de los textos, radios, ancho de `max-w-3xl`/`max-w-4xl`/`max-w-lead-lg`) en los dos idiomas, **sin desbordamiento horizontal** a 390 y con la altura de cada párrafo de 12px mayor que su `font-size` (riesgo 2). Cada fila con `deviation` afirma lo que hay de verdad y su motivo, como `layout.spec.ts`. Verificación: `npx playwright test e2e/care.spec.ts` en verde; muerde: cambiar `md:grid-cols-3` por `lg:grid-cols-3` rompe el caso de 800px.
- [x] 5.2 **Contraste calculado** con la fórmula de la SC 1.4.3 sobre el color computado, componiendo los fondos translúcidos de los ancestros (el patrón de `e2e/contrast.spec.ts`), de todos los textos de la página a 1280 y 390, en estado inicial y con los dos idiomas. Umbrales: 4,5:1 texto, 3:1 icono con significado y límites. Verificación: tabla de ratios en el informe; los peores esperados son `on-secondary-container` sobre la etiqueta de cabecera (**4,99**) y `forest-mist/90` sobre la tarjeta oscura (**5,72**), y una variación de `text-sage-leaf` sobre un fondo claro **rompe** el caso.
- [x] 5.3 **Teclado y hidratación**. Caso de Playwright: ningún elemento del contenido de `/cuidados` es enfocable ni tiene rol de botón, enlace o diálogo (spec «A read-only page»), `Tab` desde el principio pasa directo a la navegación y al pie, y **no hay avisos de consola**. Después `npm run build:dev` y `npm run test:e2e:hydration` con `/cuidados` incluida: sin `NG0500`/`NG0505` (la página no depende de nada que difiera entre servidor y cliente; los importes salen de `Intl` con el idioma de la ruta). Verificación: ambos en verde; muerde: un `<button>` añadido a la sección oscura rompe el caso de teclado.
- [x] 5.4 **Comparación visual** con la pantalla WEB (`67ff104bf45a45a0ae64d1a9a53cb1e6` / Figma `3:356`) a 1280 y 390px, con capturas. Verificación: tabla de desviaciones respecto a `design.md`, o la constatación de que no hay. Esperadas: ancho de página (**-40px**, D-1), cifras de 32px en lugar de 30/36, `h1` móvil de 32 en lugar de 30, pie oscuro de 12 en lugar de 11, título de cuidados de 18 en lugar de 20 en `md:`, y los ~20 iconos descartados. Si la sesión no puede abrir el frame, **se dice** y la comparación es contra `design.md`.
  - Resultado: Frame Figma 3:356 abierto (captura 1280×3188), idéntico a la pantalla Stitch 67ff104b…; comparación a 1280, 1024, 768, 390 y 320 px en es y en; sin desviaciones nuevas. Tabla en `design.md` → «Resultado de la comparación visual (5.4)».

| Elemento | Frame | Implementado | Estado |
  | --- | --- | --- | --- |
  | Ancho de página | 1240 (contenido 1160) | 1200 (contenido 1120) −40 px (D-1) | aceptada |
  | h1 | 30→48, 800, «&» | 48/800 en 1280, interlineado 51,84, «y» | aceptada (móvil 32, sin escalón) |
  | Hero, etiqueta | icono `spa` | sin icono | aceptada (D-5) |
  | Hero, entradilla | primera persona | voz de tienda es/en | aceptada (D-9, P-8) |
  | Banda de valores | 3 col, caja 2 `sage-leaf` | 3 col, caja 2 `secondary` (más oscura) | aceptada (contraste) |
  | Segunda banda al final | duplicada | no está | aceptada (D-2) |
  | Texto de la banda | «biodegradable» | «protegido y listo para regalar» | aceptada (D-9) |
  | Tarjetas de línea | 12 col, 4/8, filete en `lg:` | 4/8 a 1280, apiladas a 1024 y menos, filete abajo | fiel |
  | Gap entre tarjetas | 64 | 64 (24 en móvil) | fiel |
  | Dark section tras líneas | 80 | 80 | fiel |
  | Cifras 3-5 / 2-4 / 2-3 | 30 | 32, tracking-normal | aceptada |
  | Insignias y títulos de cuidados | icono | sin iconos | aceptada (D-5) |
  | Subtítulo de línea | «Hilo de Metal, Acero, Latón & Baños Nobles» | «Hilo de metal y acero inoxidable» | aceptada (D-9) |
  | Descripción del alambre | «fornituras hipoalergénicas» | quitado | aceptada |
  | Título de cuidados | 20 en `md:` | 18 | aceptada |
  | Consejos | 2 col desde `md:`, 18 px, rounded 4 | iguales a 768 y 1280 | fiel |
  | Consejo final | «Consejo de mi taller», icono 16 | «Consejo del taller:», sin icono | aceptada |
  | Dark section, radio | 16 | 16 | fiel |
  | Etiqueta oscura | «Viaje seguro y sostenible» | «Viaje seguro y cuidado» | aceptada |
  | Entradilla oscura | «100 % biodegradable» | «empaqueta con cuidado» | aceptada |
  | Tarjeta Entrega en mano | «Sureste de Madrid» + municipios | título «Entrega en mano», titular «A convenir», sin zona | aceptada (P-4) |
  | Plazo según modalidad | «estándar o urgente» | «modalidad elegida» | aceptada |
  | Pie de envío | «Número de seguimiento…» | «El pedido sale del taller cuando la pieza está lista» | aceptada |
  | Fila de devoluciones | «solución inmediata» y dos botones | solo texto | aceptada (D-4, D-6) |
  | Pie oscuro | 11 px | 12 px | aceptada |
  | Hueco final | 80 más 96 | solo 96 (sin mb-20) | aceptada |
- [x] 5.5 Puerta final: `npm run lint`, `npm run lint:tokens`, `npm run test:coverage` (≥80 % por fichero), `npm run build`, `npm run test:ssr`, `npm run test:e2e` y `npm run test:e2e:hydration` (con `build:dev`). Verificación: todos con código 0. Después, `graphify update .` (CLAUDE.md).

## 6. Revisión por la clienta (no bloquea la PR)

- [ ] 6.1 Entregar a Ester la lista de **«texto pendiente de revisión»** de `proposal.md` y las decisiones P-1 a P-8, con una recomendación cada una, **antes de publicar**. Verificación: cada fila recibe un «sí», un «cambiar por…» o un «quitar» y se aplica con una sola edición de `consts/` o de i18n. Al archivar: filas nuevas en la tabla de texto pendiente del roadmap (se editó en serie con otras ramas) y fila 9 marcada.
