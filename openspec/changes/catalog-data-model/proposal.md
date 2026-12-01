# Proposal

## Why

Las páginas rediseñadas de los changes 5 (`/joyeria`), 6 (stock), 7 (carrito) y 13 (tote bags) leen del mismo catálogo de Supabase. Antes de construirlas hay que comprobar que el esquema real aguanta lo que piden. Se inspeccionó **en solo lectura** el proyecto `Sublime` (`rrrgvoxenaabqymhtpqd`, eu-west-1) y el resultado es que **no lo aguanta**:

1. **Faltan categorías.** Existen `pendientes`, `colgantes`, `pulseras`, `anillos` y `llaveros`. El diseño de joyería pide además **earcuff** y **chokers**, y el de tote bags necesita una categoría propia.
2. **Los tote bags no caben en el modelo.** El diseño muestra 11 piezas con nombre, descripción corta, precio, **insignia** («DTF Premium», «Best Seller», «Edición Especial») y una imagen. `products` no tiene insignia. Y `stock_items` modela unidades únicas, no un catálogo de impresión bajo demanda.
3. **El carrito no tiene dónde apoyarse.** `orders` admite **una sola** pieza (`stock_item_id`), arrastra `stripe_session` y ofrece `payment_method in ('card','bizum','transfer')`, mientras que el diseño habla de Bizum, Revolut y transferencia (D7). No existe ninguna tabla de descuentos (D4) ni de líneas de pedido.
4. **Seguridad.** RLS está activa en las 7 tablas, pero `anon` y `authenticated` conservan `INSERT/UPDATE/DELETE` a nivel de privilegio en todas, `orders` y `custom_orders` aceptan inserciones públicas con `WITH CHECK (true)` (se podría crear un pedido con `order_status = 'paid'` o un importe negativo), y el asesor de Supabase avisa de que `public.rls_auto_enable()` (`SECURITY DEFINER`) es ejecutable por `anon` y `authenticated`.
5. **Rendimiento.** Las cinco claves foráneas no tienen índice (aviso `unindexed_foreign_keys`).
6. **El cliente Angular** (`ProductsService`, `Product`) no sabe de insignias ni de categoría por slug, usa `select *`, y el catálogo de producción son **cinco piezas con fotos de `picsum.photos`**. Los tests de `ProductsService` dependieron en su día de nombres de producto remotos; hoy usan un cliente simulado, y este change fija que no vuelvan a depender de datos remotos.

**Este change es solo propuesta.** No aplica ninguna migración ni toca la base de datos (ver `design.md`, SQL marcado «PROPUESTA, no aplicada»). La implementación, si se aprueba, se limita a código Angular, tipos y tests; el SQL lo aplica el usuario.

## What Changes

- **Spec de capacidad `catalog-data-model`**: qué debe garantizar el catálogo (categorías de joyería y tote bags, insignia, imágenes principales únicas, disponibilidad, lectura pública solo de lo publicado, escritura nunca desde el navegador).
- **Propuesta de SQL** en `design.md` (no aplicada): categorías nuevas, columnas `badge` y `sort_order`, restricciones de integridad, índices de clave foránea, endurecimiento de RLS y privilegios, y un esbozo de `order_items` / descuentos **condicionado a D4 y D7**.
- **Modelo y servicio de Angular** (tras aprobación): `Product` con `badge`; `ProductsService` con consulta por categoría (`getProductsByCategory(slug)`), selección explícita de columnas en lugar de `select *`, y el error de stock propagado como ya se hace en destacados; tipos de categoría exportados.
- **Datos semilla** como `INSERT` propuesto (categorías nuevas; tote bags **como marcadores**, D6), para que lo revise y aplique el usuario.
- **Tests sin red**: un test-centinela comprueba que los specs de `ProductsService` y de las páginas que lo consumen no dependen de nombres ni de datos remotos.

## Capabilities

### New Capabilities
- `catalog-data-model`: forma, integridad y exposición del catálogo (categorías, productos, imágenes, disponibilidad) y contrato del servicio que lo lee.

### Modified Capabilities
<!-- Ninguna en este change. `stock-page` y `product-card` los modificarán los changes 5, 6 y 13 cuando adopten el modelo. -->

## Frames

Frames de Figma que definen qué necesita el catálogo (este change **no implementa pantallas**):

- `3:750` «WEB Joyería (Carrito Interactivo)» y `3:3361` «Joyería»: categorías de joyería y carrito.
- `3:1335` «WEB Tote Bags» (pantalla de Stitch `21872b191e3e4c0cad57ca86ecc11197`): 11 tarjetas con nombre, descripción, precio e insignia.
- `3:2550` stock (change 6) y `3:2139` carrito (change 7), como consumidores del modelo.

## Non-goals

- **No se aplica ninguna migración ni escritura SQL.** Todo el SQL es texto en `design.md`.
- No se construyen las páginas `/joyeria`, stock, `/carrito` ni `/tote-bags` (changes 5, 6, 7, 13).
- No se implementa pago online ni Stripe (D7 queda abierta).
- No se decide la regla de descuentos (D4) ni el catálogo real de tote bags (D6): se dejan como decisiones abiertas con recomendación.
- No se sustituyen las fotos de `picsum.photos` (D8).
- No se toca `custom_orders` salvo la nota de RLS (el cuestionario es del change 8).

## Decisiones abiertas

Resumen; el detalle está en `design.md`, sección «Decisiones abiertas».

- **D4** Descuentos: tipos, cuándo aplican y dónde se calculan. *Recomendación: en cliente, con una constante tipada y sin tabla, en el change 7.*
- **D6** Tote bags: ¿filas de `products` o catálogo estático? *Recomendación: filas de `products` con categoría `tote-bags` e insignia, como marcadores hasta que Ester confirme precios y fotos.*
- **D7** ¿Se elimina Stripe? *Recomendación: sí, pero en un change posterior; aquí solo se señala.*
- **¿El stock vive en `stock_items`?** *Recomendación: sí para joyería (unidades únicas); no para tote bags, que se hacen bajo demanda.*
- **¿El carrito persiste pedidos en Supabase?** *Recomendación: no en el change 7; el pedido se formaliza por WhatsApp.*
