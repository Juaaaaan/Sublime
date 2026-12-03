# Proposal

## Why

La web enseña piezas pero no deja reunir varias en un pedido: ninguna tarjeta añade nada, el panel lateral de la cesta no se puede llenar, su botón «Proceder al Pago» solo lo cierra y sus tarifas (4,50 / 7,50 €, gratis desde 80 €) contradicen las de la tienda (3,99 €, gratis desde 45 €). El change 7 del roadmap construye el recorrido completo hasta el mensaje de WhatsApp.

Fuente de diseño: Stitch, proyecto `3544349756916163070`, pantalla WEB Carrito (fichero HTML `6872830246495470011`); equivale a los frames de Figma `3:2139` «WEB Carrito de Compra Interactivo» y `3:750` «WEB Joyería (Carrito Interactivo)».

## What Changes

- **Página `/carrito`** (carga diferida): líneas de la cesta con cantidad y retirar, aviso de envío gratis, resumen (subtotal, envío, total), elección entre envío peninsular y entrega en mano, proceso en tres pasos, métodos de abono (Bizum, Revolut, transferencia), vista previa del mensaje y «Finalizar pedido por WhatsApp». Estado vacío con salida a `/stock` y `/joyeria`.
- **«Añadir a la cesta»** en las tarjetas de `/stock` y `/joyeria`. En `/joyeria` el enlace «Pedir por WhatsApp» se conserva. En `/stock` no se pueden pedir más unidades que las disponibles.
- **La cesta se conserva** al recargar (almacenamiento del navegador, solo en cliente).
- **Panel lateral**: se queda como resumen; pierde el selector de envío y su botón lleva a `/carrito`. Gana semántica de diálogo y cierre con Escape.
- **Envío**: 3,99 € península, gratis desde 45 €; entrega en mano gratuita en Perales de Tajuña, Tielmes, Morata de Tajuña y Arganda del Rey (confirmado por el usuario el 2026-12-03). Una sola fuente en `shared/consts/`, que usan carrito y Cuidados.
- **Stripe fuera** (D7): se elimina `stripePublicKey` de los dos `environment*.ts`.

## Non-goals

- No hay pago en la web, ni descuentos (D4: ninguno en la primera versión).
- No se escribe nada en Supabase: ni pedidos ni reservas de stock. Sin SQL en este change. Los pedidos multipieza (hallazgos D1/D2) quedan para otro change.
- Tote bags fuera de la cesta (catálogo de marcador, D6).
- No se publican datos que el diseño inventa: referencia «#SCA-2024», «Edición limitada»/«Gramaje 340g» fijos, «Listo para enviar», plazos de 24-48 h para reclamar, 14 días de desistimiento, descargas en PDF ni el modal de políticas (texto legal: change 14). Tampoco la nota en primera persona firmada «Ester», que Ester no ha escrito.
- Sin campos de datos personales: nombre y dirección se hablan por WhatsApp.
- No se construyen el indicador de pasos superior ni el bloque «Garantías de una producción consciente» de la pantalla de Stitch (embalaje ecológico y fecha de finalización sin confirmar).

## Decisiones

- **D4** (descuentos): ninguno por ahora. **D7** (pagos): sin pago en la web; Bizum, Revolut y transferencia tras hablar; se retira Stripe del código sin tocar dependencias (no hay ningún paquete instalado). Ambas del usuario, 2026-12-03.
- Añadir en `/stock` y `/joyeria`; panel + página; cuatro municipios confirmados. Usuario, 2026-12-03.

## Decisiones pendientes

- Política de envíos y devoluciones completa: change 14. Aquí solo se repite la regla ya publicada en Cuidados.
- El texto nuevo del carrito lo escribió Stitch o se redacta aquí: va a la tabla de texto de marca del roadmap.

## Capabilities

### New Capabilities
- `cart-page`: la página `/carrito`, la persistencia de la cesta, el envío y el mensaje de WhatsApp.

### Modified Capabilities
- `cart-drawer`: totales sin selector de envío; el botón final lleva a la página; accesibilidad de diálogo.
- `product-card`: deja de ser puramente presentacional cuando se le pide la acción de añadir.
- `jewelry-page`: las tarjetas añaden a la cesta además de ofrecer WhatsApp.
- `tote-bags-page`: las tarjetas siguen estáticas mientras sus piezas no se puedan añadir a la cesta.
- `care-page`: nombra los municipios de la entrega en mano.

## Impact

- Código: `core/services/cart`, `core/services/shipping`, `shared/consts`, `shared/components/{cart-drawer,product-card,layout}`, `features/{cart,stock,jewelry,health-care}`, `app.routes.ts`, `public/i18n/*`, `environments/*`, `scripts/check-ssr.mjs`, `e2e/`.
- Depende de `refactor/button-anchor` (modo ancla del botón): la implementación parte de `develop` con ese refactor fusionado.
- Rendimiento: la página va en trozo diferido; el paquete inicial ya supera el presupuesto (526 kB / 500) y no debe crecer más de 3 kB.
