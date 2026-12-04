# Tasks

## 1. Página de la política

- [x] 1.1 Crear `features/returns/consts/seller.const.ts` (tipos, token y valores `null`); verificar con su spec
- [x] 1.2 Crear el componente `features/returns/returns` con cabecera, datos de quien vende y envíos, y las claves `returns.*` en es y en; spec con datos vacíos y rellenos, ambos idiomas, tarifa y municipios desde `shipping.const`
- [x] 1.3 Añadir desistimiento (con modelo de formulario y enlace a `/contacto`), piezas personalizadas y daños y garantía; spec que cubre cada escenario y prohíbe plazos, descargas y promesas
- [x] 1.4 Registrar ruta, `seo.returns.*`, `sitemap.xml`, `scripts/check-ssr.mjs` y `e2e/routes.ts`; verificar con `npm run build` y `npm run test:ssr`

## 2. Enlaces y frase de devoluciones

- [x] 2.1 Reescribir `care.shipping.returns.*` (es y en) y añadir el enlace en `shipping-section`; actualizar su spec y `e2e/care-keyboard.spec.ts` (un único control)
- [x] 2.2 Añadir el enlace en el bloque de devoluciones de `cart-order`; actualizar su spec
- [x] 2.3 Enlazar la página en el pie (`footer.links.returns`), corregir el comentario de `footer.html`; actualizar `footer.spec.ts`

## 3. Verificación

- [ ] 3.1 Actualizar `openspec/ROADMAP.md` (fila 14, datos pendientes, textos sin revisar)
- [ ] 3.2 Pasar `npm run test:coverage` (80 % por fichero), `npm run lint`, `npm run lint:tokens`, `npm run build`, `npm run test:ssr`, `npm run test:e2e` y, con `build:dev`, `npm run test:e2e:hydration`; ejecutar `graphify update .`
