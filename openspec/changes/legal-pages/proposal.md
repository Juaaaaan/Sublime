# Proposal

## Why

Antes de una release 1.0.0 faltan los documentos legales de una tienda online en España: aviso legal, política de privacidad y términos y condiciones. El change 14 dejó claro que quedaban fuera y hoy el pie solo enlaza `/envios-y-devoluciones`. Sin ellos no se dice quién vende, qué se hace con los datos que la persona escribe, ni qué se guarda en su navegador.

La web no recoge datos en un servidor propio, así que la política de privacidad es corta y comprobable. El código lo confirma: no hay `insert` ni correo saliente, todos los formularios terminan en `window.open('https://wa.me/…')`, y solo hay dos claves de `localStorage` (`sublime.lang` y `sublime.cart.v1`). Hay además terceros que reciben datos técnicos (IP) al cargar la página: Vercel (alojamiento y analítica), Supabase (catálogo e imágenes) y Google Fonts.

**Importante:** el texto lo redacta una máquina a partir de lo que el código hace y de la normativa general. No sustituye la revisión de una gestoría, y lo que el código no demuestra queda «Pendiente de rellenar», como en el change 14.

## What Changes

- **Tres páginas nuevas**, prerrenderizadas, en es y en, con la misma plantilla:
  - `/aviso-legal`: quién es el titular del sitio y cómo contactar.
  - `/politica-de-privacidad`: qué datos se tratan, adónde van, qué se guarda en el navegador, qué terceros intervienen y cómo ejercer los derechos.
  - `/terminos-y-condiciones`: cómo se hace un pedido (por WhatsApp, sin pago en la web), cómo se paga, envío y piezas personalizadas, con remisión a `/envios-y-devoluciones` para devoluciones y garantía.
- **Componentes nuevos y reutilizables**: `app-legal-page` (marco de documento: `<h1>`, entradilla, fecha de última actualización, secciones) y `app-seller-details` («Quién vende» con «Pendiente de rellenar» cuando falta un dato). Los usan las tres páginas.
- **Datos del titular**: se reutiliza `SELLER_DATA` (razón social, NIF, dirección, hoy en `null`). Una constante nueva, `LEGAL_DATA`, recoge lo que solo el titular sabe y el código no: correo para ejercer derechos y plazo de conservación de las conversaciones. Ambos en `null` hasta que se rellenen.
- **Enlaces**: fila de enlaces legales en el pie (con sus textos en es y en) y un enlace «Política de privacidad» junto a la frase «esta web no guarda tus datos» de `/contacto`, `/personaliza` y el formulario de `/talleres`. Las frases actuales no cambian.
- **Guardia de hechos**: un test que falla si el código empieza a guardar o enviar datos de forma que la política no recoge (`.insert(`, `document.cookie`, `sessionStorage`, una clave nueva de `localStorage`, un host externo nuevo en `index.html`). Obliga a revisar la política cuando el código cambie.
- **Integración**: rutas perezosas, `seo.*` por página, `sitemap.xml`, `scripts/check-ssr.mjs` y `e2e/routes.ts`.

Sin Supabase, sin dependencias nuevas y sin tocar `angular.json`, `tsconfig*`, `eslint.config.js` ni `.gitignore`.

## Excepción a la regla «una página por change» (a aprobar)

`openspec/config.yaml` pide no mezclar más de una página o un componente base por change. Aquí son tres páginas y dos componentes base. Se proponen juntos porque comparten plantilla, datos del titular y enlaces del pie, y separarlos obligaría a tocar tres veces las mismas rutas, el sitemap y el pie. **Alternativa:** tres changes (aviso, privacidad, términos), con la plantilla en el primero. Recomiendo uno solo, con commits por sección y por página.

## Non-goals

- **No se inventan datos ni cláusulas**: ni razón social, NIF, dirección, correo de derechos, plazos de conservación, ley aplicable ni jurisdicción. Lo desconocido queda «Pendiente de rellenar» o fuera del texto y se anota como pregunta abierta.
- **Banner de cookies**: no se añade. El idioma y la cesta son preferencias del navegador que no se envían a ningún sitio. Ver «Decisiones pendientes» para la analítica.
- **Autoalojar Google Fonts** (quita la petición a Google en cada carga): change aparte. La política lo describe tal como es hoy.
- **Refactorizar `/envios-y-devoluciones`** para usar los componentes nuevos: queda anotado como mejora posterior, por no tocar una página ya fusionada.
- Tabla `orders` y `custom_orders` de Supabase: ningún código las usa y sus columnas no están en el repo. No se describen en la política hasta confirmarlas.
- Política de cookies como documento aparte, consentimiento, textos sobre menores, y cualquier SQL.
- Frames de Figma o pantallas de Stitch: no hay ninguno de páginas legales. Se sigue el patrón visual de `/envios-y-devoluciones`.

## Decisiones pendientes

- **Aprobar el alcance de este change** y la excepción de las tres páginas (usuario).
- **Google Fonts** (usuario; recomendación: describirlo tal cual y abrir un change aparte para autoalojar).
- **Vercel Web Analytics** (usuario o gestoría): se carga siempre, sin consentimiento previo y sin banner. La política dice que mide visitas con un servicio de Vercel, pero **no afirma «sin cookies» ni «anónima»**: eso se confirma con la documentación de Vercel o el panel antes de afirmarlo.
- **Datos que solo conoce el titular**: razón social, NIF, dirección (`SELLER_DATA`), correo de derechos y plazo de conservación (`LEGAL_DATA`), y si hay datos reales en `orders`/`custom_orders`.
- **Revisión legal** del texto por una gestoría antes de publicar como definitivo.

## Capabilities

### New Capabilities
- `legal-pages`: tres páginas legales prerrenderizadas, bilingües y accesibles, con datos pendientes visibles, descripción fiel de lo que el sitio hace y enlaces desde el pie y los formularios.

### Modified Capabilities
- `site-navigation`: el requisito del pie deja de afirmar que no hay enlaces de privacidad ni términos, y un requisito nuevo describe la fila de enlaces legales.

## Impact

`src/app/app.routes.ts`, `src/app/features/{legal-notice,privacy,terms}/`, `src/app/shared/components/{legal-page,seller-details}/`, `src/app/shared/consts/nav/footer.const.ts`, `footer.html` y `footer.spec.ts`, `public/i18n/{es,en}.json`, `public/sitemap.xml`, `scripts/check-ssr.mjs`, `e2e/routes.ts`, `e2e/legal*.spec.ts`, las plantillas de `contact`, `customize` y `booking`, `openspec/specs/site-navigation/spec.md` y `openspec/ROADMAP.md`. El paquete inicial no debe subir: las páginas van perezosas.
