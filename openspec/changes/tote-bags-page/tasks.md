# Tasks

> Cada sección deja `lint`, `lint:tokens` y `test:coverage` en verde (el pre-commit de Husky los ejecuta enteros). Ninguna tarea crea un test que falle a propósito. Las medidas salen de la tabla «Estructura y espaciado reales del frame» de `design.md`. Se implementa **solo tras la aprobación de la propuesta** y de las decisiones abiertas.

## 0. Bloqueante: decisiones

- [x] 0.1 Resolver con el usuario las preguntas 1 a 6 de «Open Questions» de `design.md` (D6, origen de datos, acción de la tarjeta, nombres con marcas, material, cuándo enlazar). **Verificación**: cada una con respuesta escrita en `design.md`; si D6 se cierra, la fila D6 del `ROADMAP.md` se actualiza en el commit de implementación.

## 1. Datos y tarjeta

- [x] 1.1 Compilar y medir el ancho de `max-w-2xl` contra 672px (D-2 de medidas); si no es 672, añadir `--container-lead-xl: 42rem` a `@theme` **con comentario**. **Verificación**: salida del compilado con el ancho resuelto.
- [x] 1.2 Modelo `ToteBag` y constante `TOTE_BAGS` (11 entradas de marcador, `TODO(D6)`, cuatro sin insignia, ninguna con imagen) en `features/tote-bags/`. **Verificación**: test que afirma 11 entradas, ids únicos y precios positivos.
- [x] 1.3 `app-tote-bag-card` (presentacional, `OnPush`, `input.required`): foto cuadrada o recuadro «Foto próxima», insignia opcional con `text-on-surface-variant`, `h3` de 18px/600, descripción y precio con `currency: 'EUR' : 'symbol' : '1.2-2' : 'es'`. Sin `cursor-pointer`, sin zoom, sin `tabindex`. **Verificación**: specs de precio «13,95 €», sin insignia, sin foto, con foto (`ngSrc`), y que el `<article>` no es enfocable; cobertura ≥ 80 %.

## 2. Página, ruta y SEO

- [x] 2.1 Componente de página `ToteBags` con cabecera (`h1` + párrafo), `h2` y rejilla `grid-cols-1 md:grid-cols-3 gap-md`, sin enlace «Ver todas». **Verificación**: spec de estructura de encabezados (1 `h1`, 1 `h2`, 11 `h3`).
- [x] 2.2 Ruta `tote-bags` con `loadComponent` y `data: { seo: 'toteBags' }` en `app.routes.ts`, y entrada en `e2e/routes.ts`. **Verificación**: spec de ruta que resuelve el componente, y `/tote-bags` ya no redirige a la portada.
- [x] 2.3 Claves de i18n es/en con paridad (`totes.*`, `seo.toteBags.*`), todo el texto por Transloco. **Verificación**: test de paridad de claves existente en verde y el `grep` de cadenas de interfaz sin Transloco en `features/tote-bags/**` vacío (el script de `home-redesign` 6.2).

## 3. Puntos de entrada (ficheros compartidos: en serie)

- [x] 3.1 `nav.totes` en `LINKS_NAVBAR` y en i18n, con su test de navegación actualizado. **Verificación**: spec de navbar con el enlace y `aria-current` en `/tote-bags`.
- [x] 3.2 La tarjeta de tote de la portada enlaza a `/tote-bags` (`route` y `linkKey` en `botanical-elements.const.ts`, clave `elements.cards.totes.link`), y se actualiza el comentario de `footer.html`. **Verificación**: spec de la portada con el ancla activable con Intro. **Esta sección puede aplazarse al final si el usuario quiere la página sin anunciarla (D-8).**

## 4. Puertas de navegador

- [x] 4.1 `e2e/layout.spec.ts`: medir a 1280px la sección de tote bags con la tabla del frame: contenido 1152, rejilla 3 × 368 con gap 24, foto 344 × 344, relleno de tarjeta 12, `h1` 48px, `h2` 32px, `h3` 18px/600, precio 14px/600, insignia a 16/16 de la esquina de la foto. **Verificación**: `npm run test:e2e` con la sección en verde y sin `deviation` salvo las de la tabla de desviaciones. *Hecho (QA)*: 50 medidas a 1280px y 4 a 390px; 4 desviaciones (radio de tarjeta 8, foto 342, insignia 24) documentadas en `design.md` «Resultado de la captura»; probado con mutación (CSS inyectado) que muerde.
- [x] 4.2 `e2e/contrast.spec.ts`: cubre la ruta nueva en es y en (texto de insignia ≥ 4,5:1, descripción, precio, párrafo, borde de tarjeta como decorativo). **Verificación**: ratios calculados y tabla en este fichero. *Hecho (QA)*: es y en, 0 pares bajo umbral; insignia 7,04:1; borde de tarjeta 1,22:1 decorativo.
- [x] 4.3 `e2e/keyboard.spec.ts`: Tab recorre la página y **ninguna tarjeta recibe el foco**; el enlace «Tote bags» de la navegación es activable con Intro. **Verificación**: caso en verde. *Hecho (QA)*: 5 casos nuevos y 3 de la portada actualizados (la tarjeta de tote ya es un `<a>`); mutación con `tabindex` en una tarjeta los pone en rojo.
- [x] 4.4 Captura de `/tote-bags` en 1280px y comparación contra el HTML del frame, con la tabla de desviaciones (mayúsculas de la insignia, `rounded`, color del borde). **Verificación**: tabla escrita, o constatación de que no hay.

## 5. Cierre

- [ ] 5.1 Entradas nuevas en la tabla «Texto de marca escrito por máquina» de `ROADMAP.md` (las de `design.md`), y D6 / fila 13 actualizadas según lo decidido en 0.1. **Verificación**: cada clave nueva aparece en la tabla.
- [x] 5.2 Puerta final: `npm run lint`, `npm run lint:tokens`, `npm run test:coverage` (≥ 80 % por fichero), `npm run build`, `npm run test:ssr` (la ruta sirve su contenido, no el arranque del cliente), `npm run test:e2e` y `npm run test:e2e:hydration`. **Verificación**: todos con código 0; lo no comprobable (móvil sin navegador) se declara. *Hecho (QA, 2026-12-01)*: lint 0; lint:tokens ok; test:coverage 752/752 (751 en la pasada de QA; +1 del `lang="es"`), ficheros del change al 100 %; build con el aviso de presupuesto (511,04 kB, 509,46 kB ya en develop: +1,58 kB de CSS de utilidades de la página); test:ssr ok (`/tote-bags` 48 569 bytes); test:e2e 66 passed (queda un solo fallo esperado con `test.fail`, en `contrast.spec.ts`: contraste móvil de la portada, preexistente; el hallazgo de la cabecera de 1280px en español quedó corregido en `11179d5` y su caso, ya sin `test.fail`, corre en es y en); hydration 1 passed sin NG0500/NG0505. Móvil solo medido en emulación de viewport.
- [ ] 5.3 Seguimiento escrito en el informe de cierre: extraer la tarjeta compartida con `FeaturedProducts` y `/joyeria` (D-2), y migrar `TOTE_BAGS` a `products` con el change 4 (D-1).
