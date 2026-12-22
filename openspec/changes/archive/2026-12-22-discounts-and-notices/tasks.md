# Tasks

## 1. Instagram

- [x] 1.1 Cambiar handle y URL a `@sublime.craftart` en `footer.const.ts`; actualizar los tests y comentarios que nombran la cuenta antigua. Verificar: `npm test` y ningún `@sublimecraftart` ni `instagram.com/sublimecraftart` en `src/`. Evidencia (2026-12-22): 1394/1394 tests; la búsqueda en `src/` no encuentra la cuenta antigua (las únicas coincidencias de `@sublimecraftart` son correos del dominio, que no se toca).

## 2. Reglas de promoción

- [x] 2.1 Constante `PROMOTIONS` y `PromotionsService` (fecha de Madrid, reloj inyectable, nada antes del primer render). Verificar: tests de los bordes 26/27/28 de enero, viernes y zona horaria distinta. Evidencia (2026-12-22): `promotions.service.spec.ts`, 27/27 con `TZ=America/Los_Angeles` y con `TZ=Pacific/Kiritimati`.
- [x] 2.2 Cupón en memoria: aplicar, normalizar, sustituir, quitar, caducar; importe redondeado. Verificar: tests unitarios. Evidencia (2026-12-22): bloque `coupon` del mismo spec, en verde.

## 3. Cesta

- [x] 3.1 Campo de cupón en `/carrito` con error anunciado y pista de `BIENVENIDA`, es y en. Verificar: tests de teclado, error y quitar. Evidencia (2026-12-22): bloque `coupon` de `cart.spec.ts` (envio del formulario, error anunciado, sustituir, quitar con foco, es y en) y e2e con Enter a 320 px.
- [x] 3.2 Línea de descuento en los totales; envío gratis con el subtotal sin descontar. Verificar: escenario de 46,00 € y bordes de 45 €. Evidencia (2026-12-22): `cart.spec.ts` en verde con 46,00 € -> 41,40 € y envio gratis, 44,99 € con envio de 3,99 € y 45 € con envio gratis.
- [x] 3.3 Cupón, descuento y regalo del viernes en el mensaje; reevaluar la fecha al pedir; aviso del viernes en la página. Verificar: tests de mensaje, longitud de URL y e2e de vista previa igual a la URL. Evidencia (2026-12-22): tests de mensaje, caducidad con la pagina abierta y longitud de URL; `e2e/cart.spec.ts` 16/16 (vista previa igual a la URL con cupon en viernes) e hidratacion @dev en verde; `npm run test:coverage` 1435/1435.

## 4. Avisos

- [x] 4.1 Barra de cumpleaños diferida al principio de `<main>`, con copiar y enlace a la cesta, es y en. Verificar: tests de fecha y de copia fallida. — Evidencia: layout-birthday, promo-code specs y e2e/birthday.spec.ts.
- [x] 4.2 Pop-up diferido con cierre por botón, Escape y fondo, devolución de foco y sin reaparecer; no abre en `/carrito` ni con panel o menú abiertos. Verificar: tests unitarios. — Evidencia: specs de layout-birthday y e2e (Escape, sin reaparecer).
- [x] 4.3 e2e con reloj simulado: 27 de enero (barra, pop-up, cupón, 320 px, sin errores de consola) y día normal (nada). Verificar: `npm run test:e2e` y `test:e2e:hydration`. — Evidencia: e2e/birthday.spec.ts 4/4, test:e2e y test:e2e:hydration en verde, capturas a 1280 y 320.

## 5. Términos

- [x] 5.1 Apartado de promociones es/en, `LEGAL_LAST_UPDATED` y marcadores de SSR. Verificar: `terms.spec.ts`, `npm run build` y `npm run test:ssr`. — Evidencia: terms.spec.ts, build y test:ssr en verde.

## 6. Integración

- [x] 6.1 Verificar `npm run test:coverage` (80 % por fichero), `npm run lint`, `npm run lint:tokens`, `npm run build` sin avisos de presupuesto y `npm run test:ssr`. — Evidencia: 1453 tests, 99,86 % de líneas, lint, lint:tokens, build (456,89 kB, sin avisos) y test:ssr en verde.
