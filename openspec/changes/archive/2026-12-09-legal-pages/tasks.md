# Tasks

## 1. Datos y componentes compartidos (sin rutas todavía)

- [x] 1.1 Crear `src/app/features/legal/consts/legal.const.ts` con `LegalData` (`rightsEmail`, `conversationRetention`), `LEGAL_DATA_PENDING` (ambos `null`), el token `LEGAL_DATA` (`providedIn: 'root'`) y `LEGAL_LAST_UPDATED`. Spec con el estilo de `seller.const.spec.ts`: los campos están en `null`, el token se puede sobrescribir en `TestBed` y la fecha es una fecha ISO válida. Verificar con `npx ng test --include='**/legal.const.spec.ts' --watch=false`.
- [x] 1.2 Crear `app-seller-details` en `src/app/shared/components/seller-details/`: lee `SELLER_DATA` y pinta razón social, NIF y dirección en un `<dl>` con `<span data-pending class="italic">` cuando el valor es `null`. Claves `legal.seller.*` y `legal.common.pending` en es y en (texto «Pendiente de rellenar» / «To be completed»). Spec: los tres marcadores con los datos por defecto, el valor cuando se sobrescribe el token, un `<dl>` con `<dt>`/`<dd>` y sin texto fijo. Verificar con su spec y `translations.spec.ts`.
- [x] 1.3 Crear `app-legal-page` en `src/app/shared/components/legal-page/`: `input()` de `title`, `intro` y `updated` (ISO), `<h1>`, entradilla, fecha de actualización con `Intl.DateTimeFormat` según el idioma activo (sin acceder a `window`) y `<ng-content>` para las secciones; clases de contenedor de returns. Claves `legal.common.updated` en es y en. Spec: un solo `<h1>`, la fecha formateada en es y en, proyección del contenido y SSR sin `window` ni `document`. Verificar con su spec.
- [x] 1.4 Cierre de la sección: `npm run lint`, `npm run lint:tokens`, `npm run test:coverage` (≥ 80 % por fichero nuevo) y `npm run build` en verde. Un commit.

## 2. Aviso legal

- [x] 2.1 Crear `src/app/features/legal-notice/` (componente `LegalNotice`, plantilla, spec) con `app-legal-page`, `app-seller-details` y los apartados del aviso (titular, contacto publicado desde `environment`, dominio, objeto del sitio, contenidos, enlaces a terceros, remisión a privacidad y términos). Claves `legalNotice.*` y `seo.legalNotice.{title,description}` en es y en, redactadas por el developer sin copiar textos ajenos ni inventar datos. Verificar con su spec (marcadores de pendiente, un solo h1, h2 por apartado, sin saltos de nivel) y `translations.spec.ts`.
- [x] 2.2 Añadir la ruta `/aviso-legal` (`loadComponent`, `data: { seo: 'legalNotice' }`) en `src/app/app.routes.ts`, la entrada de `public/sitemap.xml`, la de `scripts/check-ssr.mjs` (dos marcadores del texto) y la de `e2e/routes.ts` (y su comentario de recuento). Verificar con `npm run build`, `npm run test:ssr` y `npx playwright test e2e/sitemap.spec.ts`.
- [x] 2.3 Escribir `e2e/legal-notice.spec.ts` (es y en): título y h1 propios, `<html lang>`, sin desbordamiento horizontal a 320 px, contraste de texto ≥ 4,5:1, foco visible por teclado y marcadores de pendiente visibles. Seguir `e2e/returns.spec.ts`. Verificar con `npx playwright test e2e/legal-notice.spec.ts`.
- [x] 2.4 Cierre de la sección: lint, lint:tokens, test:coverage, build, `test:ssr` y los e2e de esta sección en verde. Un commit.

## 3. Política de privacidad

- [x] 3.1 Crear `src/app/features/privacy/` (componente, plantilla, spec) y `consts/privacy.const.ts` con `PRIVACY_STORAGE_KEYS` (lista de las dos claves, importando `LANG_STORAGE_KEY` y `CART_STORAGE_KEY`) y `PRIVACY_THIRD_PARTIES`. Apartados del diseño D4 (responsable, formularios y WhatsApp, navegador, terceros, conservación, derechos, cambios). Claves `privacy.*` y `seo.privacy.*` en es y en. Solo hechos comprobables: sin «sin cookies», sin «anonimizado», sin región ni plazo inventados; `rightsEmail` y `conversationRetention` desde `LEGAL_DATA` con marcador de pendiente. Verificar con su spec, incluido un test que compara `PRIVACY_STORAGE_KEYS` con las constantes reales y otro que busca en es y en las palabras prohibidas.
- [x] 3.2 Añadir la ruta `/politica-de-privacidad` (`data: { seo: 'privacy' }`), `sitemap.xml`, `scripts/check-ssr.mjs` y `e2e/routes.ts`. Verificar con `npm run build`, `npm run test:ssr` y `e2e/sitemap.spec.ts`.
- [x] 3.3 Escribir `e2e/privacy.spec.ts` (es y en): título y h1 propios, las dos claves nombradas en la página, los terceros nombrados, 320 px sin desbordamiento, contraste, teclado y marcadores de pendiente de derechos y conservación. Verificar con `npx playwright test e2e/privacy.spec.ts`.
- [x] 3.4 Cierre de la sección: lint, lint:tokens, test:coverage, build, test:ssr y e2e en verde. Un commit.

## 4. Términos y condiciones

- [x] 4.1 Crear `src/app/features/terms/` (componente, plantilla, spec) con los apartados de D4 (objeto y quién vende, cómo se hace un pedido, pago, envío y entrega en mano, piezas personalizadas, desistimiento y garantía, propiedad intelectual, cambios). Claves `terms.*` y `seo.terms.*` en es y en. Remite a `/envios-y-devoluciones` y `/cuidados` con `routerLink`, sin repetir lo que dicen. Sin plazos ni «entrega inmediata». Verificar con su spec, incluido un test que busca «24 h», «entrega inmediata» y plazos de entrega en es y en.
- [x] 4.2 Añadir la ruta `/terminos-y-condiciones` (`data: { seo: 'terms' }`), `sitemap.xml`, `scripts/check-ssr.mjs` y `e2e/routes.ts`. Verificar con `npm run build`, `npm run test:ssr` y `e2e/sitemap.spec.ts`.
- [x] 4.3 Escribir `e2e/terms.spec.ts` (es y en): título y h1, enlaces a `/envios-y-devoluciones` operativos, 320 px, contraste, teclado y que el apartado de pedidos dice que no se paga en la web. Verificar con `npx playwright test e2e/terms.spec.ts`.
- [x] 4.4 Cierre de la sección: lint, lint:tokens, test:coverage, build, test:ssr y e2e en verde. Un commit.

## 5. Pie, enlaces desde los formularios y guardia de hechos

- [x] 5.0 Añadir en `legal-notice.html` los enlaces `routerLink` a `/politica-de-privacidad` y `/terminos-y-condiciones` en el apartado «Otros documentos» (en la sección 2 ese apartado es solo texto porque las rutas aún no existen); ajustar `legal-notice.spec.ts` y `e2e/legal-notice.spec.ts` (enlaces operativos, ≥ 44 px, foco).
- [x] 5.1 Añadir `LINKS_LEGAL` a `footer.const.ts` y la fila legal en `footer.html`, con claves `footer.links.{legalNotice,privacy,terms}` en es y en. Zonas pulsables de ≥ 44 px, `aria-current="page"` en la página actual, sin desbordar a 320 px, sin enlaces en cabecera ni menú móvil. Ajustar `footer.spec.ts` (el recuento de enlaces totales y el de 44 px) y `e2e/header.spec.ts` si recorre el pie. Verificar con `footer.spec.ts` y `npx playwright test e2e/header.spec.ts e2e/mobile.spec.ts`.
- [x] 5.2 Añadir `legal.privacyLink` en es y en y el enlace `routerLink="/politica-de-privacidad"` tras la frase de datos en `contact.html`, `customize.html` y `booking.html`, sin cambiar las frases existentes. Ajustar `contact.spec.ts`, `customize.spec.ts` y `booking.spec.ts`: hay enlace, ≥ 44 px, la frase original no cambia. Verificar con esos specs y `e2e/contact.spec.ts`.
- [x] 5.3 Escribir `e2e/legal-facts.spec.ts` (Node, sin navegador) con las comprobaciones de D8. Demostrar el rojo con mutaciones temporales reales (una clave nueva de `localStorage`, un `document.cookie`, un `<link href="https://example.com/...">` en `index.html`, un `.insert(`), anotar las salidas y restaurar. Verificar con `npx playwright test e2e/legal-facts.spec.ts` en verde y `git status` sin restos.
- [x] 5.4 Cierre de la sección: lint, lint:tokens, test:coverage, build, test:ssr y `npx playwright test --grep-invert @dev` en verde. Un commit.

## 6. Verificación y cierre

- [x] 6.1 Batería completa sobre el árbol final: `test:coverage` (≥ 80 % por fichero), `lint`, `lint:tokens`, `build` (paquete inicial ≤ 455 kB, el tope ampliado en la sección 5, y sin aviso de presupuesto), `test:ssr`, `test:e2e` completo, `build:dev` y `test:e2e:hydration` (las tres páginas hidratan sin avisos); dejar `dist/` con el build de producción. Anotar cada cifra en `design.md`.
- [x] 6.2 Actualizar `openspec/ROADMAP.md`: fila 18 como hecha con fecha y cifras, sección «Change 18: pendientes» (datos del titular y de `LEGAL_DATA` sin rellenar, revisión legal, Vercel Analytics, `orders` y `custom_orders`, Google Fonts, ley aplicable y menores, refactor de returns), claves i18n pendientes de revisión y retirar la nota «Políticas legales (posterior al change 14)».
