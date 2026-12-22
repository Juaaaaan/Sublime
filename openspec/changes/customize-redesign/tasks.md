# Tasks

## 1. Arreglo pendiente en la cesta

- [x] 1.1 Región viva de `cart-coupon` siempre renderizada y sin hueco visible. Verificar: test de la región vacía presente y e2e de la cesta.

## 2. Primitivos

- [x] 2.1 `app-radio-group`: columnas configurables en `card` y variante `swatch` con nombre visible, borde 3:1 y 44px. Verificar: specs de teclado, marcado y columnas.
- [x] 2.2 `app-input`: `autocomplete`. Teléfono (patrón y normalización) a `shared`, usado por contacto. Verificar: specs de ambos.

## 3. Datos

- [x] 3.1 Tokens de color en `tailwind.css` y constantes de categorías, piezas, fornituras y 30 pigmentos, con textos es/en. Verificar: test de 30 claves únicas en ambos idiomas y `lint:tokens`.

## 4. Página

- [ ] 4.1 Formulario nuevo (categoría, pieza, fornitura, color plegable, nombre, teléfono, idea), errores y foco, mensaje de WhatsApp. Reescribir `customize.spec.ts` y el spec del mensaje. Verificar: escenarios del delta y longitud máxima de URL.
- [ ] 4.2 Columna lateral con foto, resumen en vivo y garantías (envío y entrega en mano desde las constantes), sin controles. Verificar: tests de resumen y de columna sin foco.
- [ ] 4.3 e2e y SSR: actualizar `customize*.spec.ts`, `mobile.spec.ts` y marcadores; teclado, 320px, contraste. Verificar: `test:e2e`, `test:e2e:hydration` y `test:ssr`.

## 5. Privacidad y SEO

- [ ] 5.1 `privacy.forms.customize` y `seo.customize.description` es/en. Verificar: specs de privacidad y SEO.

## 6. Integración

- [ ] 6.1 `test:coverage` (80 % por fichero), `lint`, `lint:tokens`, `build` sin avisos y `test:ssr`.
