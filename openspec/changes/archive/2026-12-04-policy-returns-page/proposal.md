# Proposal

## Why

La web no publica una política de envíos y devoluciones ni informa del derecho de desistimiento de 14 días de las piezas no personalizadas. La única frase existente («Las piezas personalizadas no admiten devolución, salvo desperfecto en el transporte», en `/cuidados` y `/carrito`) puede leerse como un recorte de derechos.

## What Changes

- Página nueva `/envios-y-devoluciones`, prerenderizada, en es y en: datos de quien vende, envíos, desistimiento de 14 días con su excepción y formulario modelo, daños en el transporte y garantía legal.
- Los seis datos que faltan (nombre o razón social, NIF, dirección, correo para devoluciones, quién paga el envío de vuelta, plazo de aviso de daños) quedan como **«Pendiente de rellenar»** en un único conjunto de datos (decisión del usuario, 2026-12-04). No se inventa ninguno ni se reutiliza el correo de contacto.
- La frase de devoluciones de `/cuidados` y `/carrito` se reescribe: distingue personalizadas de no personalizadas, menciona los 14 días y la garantía legal, y enlaza a la página nueva.
- Enlace en el pie y entrada en `sitemap.xml`.

Diseño: no hay frame propio. La estructura sale del modal «Políticas del Taller, Envíos y Devoluciones» de la pantalla de Stitch del carrito (fichero `6872830246495470011`), que corresponde al frame de Figma `3:2139` («WEB Carrito de Compra Interactivo»); `3:356` («WEB Cuidados y Tiempos») aporta la fila de devoluciones. Figma no se ha leído (sin cuota).

## Non-goals

- Política de privacidad, aviso legal completo, términos y cookies: change aparte (la web usa Vercel Analytics y necesita su propia revisión). `customize.dataNote` se queda como está.
- Modal, descarga en PDF o botón «Entendido»: es una página.
- Lo que el diseño afirma sin respaldo: plazo de 24-48 h, reparación o reposición inmediata, devolución «sin usar y con el envoltorio original» como condición, que las irregularidades «no constituyen defecto», envase ecológico.
- Plazos de fabricación y envío (siguen en `/cuidados`, sin verificar).
- Enlace desde la cabecera (change 15), `noindex`, Supabase y dependencias.

## Decisiones pendientes

| Dato | Estado |
| --- | --- |
| Nombre o razón social | Pendiente de rellenar |
| NIF | Pendiente de rellenar |
| Dirección | Pendiente de rellenar |
| Correo para devoluciones | Pendiente de rellenar |
| Quién paga el envío de vuelta (desistimiento) | Pendiente de rellenar |
| Plazo para avisar de un daño en el transporte | Pendiente de rellenar |

El texto legal lo redacta una máquina a partir de la normativa de consumo española (RDL 1/2007) y **no ha pasado revisión legal**.

## Capabilities

### New Capabilities
- `returns-policy-page`: contenido, estructura y límites de la página de envíos y devoluciones.

### Modified Capabilities
- `care-page`: la regla de devoluciones cambia y la página gana un único enlace, a la política publicada.
- `cart-page`: el bloque de devoluciones informa del desistimiento y enlaza a la política.
- `site-navigation`: el pie enlaza la política.

## Impact

`app.routes.ts`, `features/returns/` (nueva), `features/health-care/components/shipping-section`, `features/cart/components/cart-order`, `footer.const.ts` y `footer.html`, `public/i18n/{es,en}.json`, `public/sitemap.xml`, `scripts/check-ssr.mjs`, `e2e/routes.ts`, `e2e/care-keyboard.spec.ts`, `openspec/ROADMAP.md`. Sin dependencias ni datos.
