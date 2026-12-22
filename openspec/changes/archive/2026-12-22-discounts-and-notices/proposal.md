# Proposal

## Why

La tienda quiere ofrecer un descuento de bienvenida y celebrar el cumpleaños de Ester (27 de enero) con un cupón anunciado en la web. Tiene que estar publicado antes del 27 de enero de 2027. Además, el enlace de Instagram apunta a una cuenta equivocada.

## What Changes

- Cupón en `/carrito`: `BIENVENIDA` (10 %, primera compra, siempre) y `CUMPLESUBLIME` (7 %, solo el 27 de enero en hora de España). Un cupón por pedido; el código y el descuento van en el mensaje de WhatsApp.
- Barra de aviso y pop-up de cumpleaños, solo el 27 de enero.
- Aviso de «Viernes de Taller» (marcapáginas de regalo) en `/carrito` y en el mensaje, solo los viernes.
- Condiciones de los cupones y del regalo en `/terminos-y-condiciones`.
- Instagram: `@sublime.craftart`.

## Capabilities

### New Capabilities
- `promotions`: cuándo existe cada promoción y cómo se anuncia.

### Modified Capabilities
- `cart-page`: la regla «No se aplican descuentos» pasa a admitir un cupón; total y mensaje lo reflejan.
- `legal-pages`: los términos describen las promociones.

## Fuentes de diseño

Stitch `9596607609026117933` (no Figma): «Home con Pop-up Descuento», «Banners de Descuento», «Recursos & Avisos de Tienda», «WEB Carrito de Compra Interactivo».

## Non-goals

- Cupones en el panel lateral de la cesta, en Supabase o validados en servidor.
- Héroe «-7 %», insignia mini, píldora flotante, botón flotante de reabrir, tarjeta VIP de Instagram, contadores o «unidades restantes».
- Publicar las pantallas de banners como páginas.
- Fotos de tote bags (change 21).

## Decisiones pendientes

Valores por defecto de design.md, a confirmar al aprobar: base del descuento y del envío gratis, persistencia del cupón, y dónde se anuncia `BIENVENIDA` y el regalo del viernes.

## Impact

`features/cart`, layout (barra y pop-up diferidos), `features/terms`, i18n es/en, constante de Instagram. Sin cambios en Supabase, sin dependencias nuevas, sin claves nuevas de `localStorage`. El change toca más de una página: así quedó agrupado en el roadmap.
