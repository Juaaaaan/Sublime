# Design

## Context

Estado real de Supabase, leído **solo con lectura** el 2026-12-01 (`list_tables`, `get_advisors` de seguridad y rendimiento, y `SELECT` sobre `pg_policies`, `pg_indexes`, `information_schema.role_table_grants` y las tablas de catálogo). No se ha ejecutado ninguna escritura ni migración. No existe carpeta `supabase/` en el repo: el esquema solo vive en la base.

### Tablas (`public`, RLS activa en las siete)

| Tabla | Columnas relevantes | Filas |
| --- | --- | --- |
| `categories` | `id`, `name`, `slug` (único), `created_at` | 5: pendientes, colgantes, pulseras, anillos, llaveros |
| `collections` | `id`, `name`, `slug` (único), `description`, `is_active` | 2: ethereal-petals, oceanic-depths |
| `products` | `id`, `name`, `slug` (único), `description`, `price numeric`, `category_id`, `collection_id`, `is_customizable`, `is_active` | 5 |
| `product_images` | `id`, `product_id`, `url`, `is_primary`, `sort_order` | 8 (todas `picsum.photos`) |
| `stock_items` | `id`, `product_id`, `status` (`available`/`reserved`/`sold`), `created_at`, `sold_at` | 5 (todas `available`) |
| `orders` | una sola `stock_item_id`, datos de cliente, `shipping_method` (`ordinary`/`certified`/`in_person`), `payment_method` (`card`/`bizum`/`transfer`), `stripe_session`, `total_amount`… | 0 |
| `custom_orders` | cuestionario de personalización | 0 |

Productos de hoy: Anillo Geometric Clarity (38 €), Colgante Nebula Drift (65 €), Llavero Petal Garden (18 €, **sin stock**), Pendientes Botanical Drops (42 €, **2 unidades**) y Pulsera Copper Current (82 €).

### Políticas RLS

| Tabla | Política | Cmd | Condición |
| --- | --- | --- | --- |
| `categories` | Public read categories | SELECT | `true` |
| `collections` | Public read active collections | SELECT | `is_active` |
| `products` | Public read active products | SELECT | `is_active` |
| `product_images` | Public read product images | SELECT | `true` |
| `stock_items` | Public read available stock | SELECT | `status = 'available'` |
| `orders` | Public insert orders | INSERT | `WITH CHECK (true)` |
| `custom_orders` | Public insert custom orders | INSERT | `WITH CHECK (true)` |

No hay ninguna política de `UPDATE`/`DELETE`, así que hoy el navegador no puede modificar nada: **RLS cubre el hueco, pero es la única barrera** (ver hallazgos).

### Hallazgos de seguridad y rendimiento

| # | Gravedad | Hallazgo | Corrección propuesta |
| --- | --- | --- | --- |
| S1 | importante | `anon` y `authenticated` tienen `INSERT/UPDATE/DELETE` como **privilegio** en las siete tablas. Solo RLS lo impide; una política mal añadida lo abriría | `REVOKE` de escritura en catálogo (SQL 3) |
| S2 | importante | `orders` y `custom_orders` aceptan inserción con `WITH CHECK (true)`: se puede insertar `order_status = 'paid'`, `payment_status = 'paid'` o `total_amount` negativo, y rellenar la tabla de basura | Política con estado inicial y límites (SQL 3) |
| S3 | menor | `product_images` es legible aunque el producto esté inactivo (`true`); `stock_items` se filtra por estado pero no por producto activo | Condicionar a `products.is_active` (SQL 3) |
| S4 | menor | Advisor `0028/0029`: `public.rls_auto_enable()` es `SECURITY DEFINER` y ejecutable por `anon` y `authenticated` vía `/rest/v1/rpc/rls_auto_enable` | `REVOKE EXECUTE` (SQL 3). **Comprobar antes quién la usa**: parece ser un disparador de eventos de utilidad |
| P1 | menor | Advisor `0001`: cinco claves foráneas sin índice (`orders.stock_item_id`, `product_images.product_id`, `products.category_id`, `products.collection_id`, `stock_items.product_id`) | Índices (SQL 2) |
| D1 | importante | Los pedidos no pueden tener varias piezas (`stock_item_id` único): no sirven al carrito | Esbozo `order_items`, condicionado (SQL 5) |
| D2 | menor | `orders.payment_method` no admite `revolut`; `stripe_session` y `'card'` sobran si D7 elimina Stripe | Solo se señala; no se toca aquí |

Ninguna de las tablas tocadas por el catálogo (`categories`, `collections`, `products`, `product_images`, `stock_items`) tiene RLS desactivada.

### Código Angular actual

- `ProductsService` (`core/services/products/`): `getFeaturedProducts(limit)` **lanza** ante error (decisión D-5 de `home-redesign`); `getAvailableStock()` devuelve `[]` ante error, a propósito pero con el mismo defecto que se corrigió en destacados; `getPrimaryImage()` quita el `?token` de la URL; `PRODUCT_QUERY` usa `*`.
- `Product` (`shared/models/products/products.model.ts`): sin `badge`, y los tipos `Category` y `collection` no se exportan (este último en minúscula).
- `CartService` guarda `CartItem { product, quantity }` en memoria; no hay envío ni descuentos en el modelo.
- `ProductsService.spec.ts` usa un cliente simulado encadenable (`createMockClient`) con un producto `name: 'mock'`: ya **no** depende de datos remotos. Lo que falta es un **guardián** que lo impida de nuevo (tarea 4.1).
- Nada en `src/` consulta `orders`, `custom_orders`, `categories` ni `collections` directamente.

## Goals / Non-Goals

**Goals:**
- Que el esquema soporte, sin más cambios, `/joyeria` por categoría, la página de stock, un carrito multipieza por WhatsApp y las 11 tarjetas de tote bags.
- Que toda propuesta de esquema sea **texto revisable** y reversible, no aplicada.
- Cerrar los hallazgos S1–S3 y P1 con SQL pequeño y de bajo riesgo.
- Un `ProductsService` tipado, con error visible y sin `select *`.

**Non-Goals:**
- Aplicar migraciones. Pagos online. Regla de descuentos. Catálogo real de tote bags. Cambiar fotos. Las páginas de los changes 5, 6, 7 y 13.

## Decisiones

### D-1. Los tote bags son filas de `products`, sin `stock_items`

Una categoría `tote-bags` en `products` reutiliza `ProductCard`, `ProductsService` y el carrito sin código nuevo. Las 11 tarjetas del diseño caben en `name`, `description` (descripción corta), `price`, una imagen principal en `product_images` y una **insignia nueva**. Como son estampados DTF bajo demanda, **no llevan unidades en `stock_items`**: no aparecen en la página de stock y no se pueden «vender dos veces». Alternativa descartada: catálogo estático en el código, que duplicaría precios fuera de la base y rompería el carrito. **Depende de D6**: hasta que Ester confirme, las filas son marcadores (ver «Decisiones abiertas»).

### D-2. La insignia es texto libre corto, no enumeración

`products.badge text null` con `CHECK (char_length(badge) <= 24)`. Tres valores hoy («DTF Premium», «Best Seller», «Edición Especial») que es probable que cambien; una enumeración o tabla aparte obligaría a una migración por cada cambio de rótulo. Consecuencia: el texto está en la base, **no pasa por Transloco**. Es aceptable mientras sean nombres de marca; si Ester pide inglés, se pasa a clave de traducción (`badge_key`). Se anota en decisiones abiertas.

### D-3. Categorías con orden y alta, no borrado

Se añaden `earcuff`, `chokers` y `tote-bags` y una columna `sort_order`. `anillos` y `llaveros` se **conservan** (hay dos productos en ellas); el diseño no las muestra, así que `/joyeria` decidirá si las enseña (change 5). Los textos visibles de la categoría (`name`) vienen de la base; si hace falta es/en, `name` pasa a clave de traducción y la web traduce por `slug`. Recomendación: traducir **por slug** en el cliente (`catalog.category.<slug>`), y que `name` quede como respaldo.

### D-4. Imagen principal única, por índice parcial

`CREATE UNIQUE INDEX ... ON product_images (product_id) WHERE is_primary`. Hoy `getPrimaryImage` hace `find(is_primary) ?? images[0]`; con la garantía de la base, el segundo caso queda solo como red para productos sin ninguna principal.

### D-5. Stock: una fila por unidad, sin reserva con caducidad

`stock_items` ya modela unidades únicas con `available/reserved/sold`. Se mantiene. No se propone caducidad de `reserved`: sin pago online no hay reservas automáticas; si la clienta marca una pieza como reservada tras hablar con alguien, lo hace a mano. Se añade el índice `(product_id, status)` para la consulta de stock. La página de stock muestra **una tarjeta por unidad** (Pendientes Botanical Drops saldría dos veces): decisión de presentación del change 6.

### D-6. Los descuentos no se modelan en la base en este change

Ver D4 en «Decisiones abiertas». Se deja un esbozo de tabla `discounts` (SQL 5) **solo como opción**, no como propuesta a aplicar.

### D-7. Envío y umbral gratis son constantes de la web, no datos

3,99 € y gratis desde 45 € son reglas de negocio estables y poco numerosas. Viven en una constante tipada en el change 7, no en una tabla. `orders.shipping_method` (`ordinary/certified/in_person`) no coincide con el diseño (envío estándar, entrega en mano gratuita en el sureste de Madrid); si el carrito termina guardando pedidos, se reajusta entonces.

### D-8. Cliente: columnas explícitas, errores propagados, categoría por slug

- `PRODUCT_QUERY` pasa de `*` a la lista de columnas que el modelo usa (`id, name, slug, description, price, is_customizable, badge`) más las relaciones.
- Nuevo `getProductsByCategory(slug: string, limit?: number): Promise<Product[]>`, con filtro `categories!inner(slug)` y `is_active`; **lanza** ante error, como destacados.
- `getAvailableStock()` pasa a lanzar y la página de stock decide cómo mostrarlo (el estado de error de la página es del change 6). Esto cambia un comportamiento y su test (`should return an empty array when supabase returns an error`).
- `normalizeProduct` no ordena en el sitio (`sort` muta el array recibido): copia antes de ordenar.
- Se exportan `Category` y `Collection` (hoy `collection` en minúscula y sin exportar).

### D-9. Tests sin red, con guardián

El spec actual ya simula el cliente. Se añade un spec-guardián que lee los ficheros `*.spec.ts` de catálogo y falla si encuentra una cadena de producto del seed real (los cinco nombres de hoy) o `supabase.co`/`picsum.photos`. Así el problema histórico (tests atados a nombres remotos) no vuelve en silencio.

## SQL — PROPUESTA, no aplicada

> **Todo lo de esta sección es texto para revisar. No se ha ejecutado ni se ejecutará desde este change.** Lo aplica el usuario, por partes, con copia de seguridad o rama de Supabase.

### SQL 1. Categorías, insignia y orden — PROPUESTA, no aplicada

```sql
-- Vuelta atrás: ver al final del bloque
alter table public.categories add column if not exists sort_order integer not null default 0;

insert into public.categories (name, slug, sort_order) values
  ('Pendientes', 'pendientes', 10),
  ('Colgantes',  'colgantes',  20),
  ('Pulseras',   'pulseras',   30),
  ('Earcuff',    'earcuff',    40),
  ('Chokers',    'chokers',    50),
  ('Tote bags',  'tote-bags',  60)
on conflict (slug) do update set sort_order = excluded.sort_order;

update public.categories set sort_order = 70 where slug = 'anillos';
update public.categories set sort_order = 80 where slug = 'llaveros';

alter table public.products add column if not exists badge text
  check (badge is null or (char_length(badge) between 1 and 24));

-- Vuelta atrás:
--   alter table public.products drop column badge;
--   delete from public.categories where slug in ('earcuff','chokers','tote-bags');  -- solo si no tienen productos
--   alter table public.categories drop column sort_order;
```

### SQL 2. Integridad e índices — PROPUESTA, no aplicada

```sql
alter table public.products
  add constraint products_price_nonnegative check (price >= 0);

create unique index if not exists product_images_one_primary_idx
  on public.product_images (product_id) where is_primary;

-- Cubren las cinco claves foráneas que avisa el asesor, más la consulta de stock
create index if not exists products_category_idx   on public.products (category_id) where is_active;
create index if not exists products_collection_idx on public.products (collection_id);
create index if not exists products_active_created_idx on public.products (created_at desc) where is_active;
create index if not exists product_images_product_idx on public.product_images (product_id, sort_order);
create index if not exists stock_items_product_status_idx on public.stock_items (product_id, status);
create index if not exists orders_stock_item_idx on public.orders (stock_item_id);

-- Vuelta atrás: drop index <nombre>; alter table public.products drop constraint products_price_nonnegative;
```

Riesgo: el índice único parcial falla si algún producto tiene hoy dos imágenes `is_primary`. **Comprobar antes**: `select product_id from product_images where is_primary group by 1 having count(*) > 1;` (consulta de solo lectura).

### SQL 3. RLS y privilegios — PROPUESTA, no aplicada

```sql
-- S1: el navegador no escribe catálogo
revoke insert, update, delete on
  public.categories, public.collections, public.products,
  public.product_images, public.stock_items
from anon, authenticated;

-- S3: no filtrar imágenes ni stock de productos inactivos
drop policy if exists "Public read product images" on public.product_images;
create policy "Public read product images" on public.product_images
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_active));

drop policy if exists "Public read available stock" on public.stock_items;
create policy "Public read available stock" on public.stock_items
  for select to anon, authenticated
  using (status = 'available'
         and exists (select 1 from public.products p where p.id = product_id and p.is_active));

-- S2: los pedidos solo nacen en estado inicial y sin importes negativos
drop policy if exists "Public insert orders" on public.orders;
create policy "Public insert orders" on public.orders
  for insert to anon, authenticated
  with check (order_status = 'pending' and payment_status = 'pending'
              and total_amount >= 0 and shipping_cost >= 0);

drop policy if exists "Public insert custom orders" on public.custom_orders;
create policy "Public insert custom orders" on public.custom_orders
  for insert to anon, authenticated
  with check (status = 'pending_review');

-- S4: comprobar primero quién usa la función (select prosrc from pg_proc ...)
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- Vuelta atrás: restaurar las políticas anteriores (using/with check true o status='available')
--   y `grant insert, update, delete on ... to anon, authenticated;`
```

Nota: `to anon, authenticated` en lugar del `public` actual deja la lectura igual para la web (que usa la clave `anon`). Las políticas antiguas se llamaban igual; el `drop ... if exists` + `create` es idempotente.

### SQL 4. Semilla de tote bags (marcadores, **depende de D6**) — PROPUESTA, no aplicada

```sql
-- Solo si D6 se resuelve como «filas de products». Precios y nombres del diseño de Stitch,
-- que es texto de relleno (ver ROADMAP, «el texto del Figma es relleno»). Sin imágenes reales (D8).
insert into public.products (name, slug, description, price, category_id, badge, is_customizable)
select v.name, v.slug, v.descr, v.price, c.id, v.badge, false
from (values
  ('Harry Potter',     'tote-harry-potter',    'Estampado DTF de alta definición, 100% algodón', 13.95, 'DTF Premium'),
  ('But first, coffee','tote-but-first-coffee','Estampado DTF duradero, 100% algodón',           12.95, 'DTF Premium'),
  ('Tarde, pero yendo','tote-tarde-pero-yendo','Estampado DTF tipográfico, 100% algodón',       13.95, 'DTF Premium'),
  ('SUBLIME',          'tote-sublime',         'Diseño Sublime DTF, 100% algodón',               9.95, 'Edición Especial'),
  ('The Matcha Club',  'tote-matcha-club',     'Ilustración matcha en DTF, 100% algodón',       13.95, 'DTF Premium'),
  ('MADRIZ',           'tote-madriz',          'Estampado DTF con silueta de oso, 100% algodón',15.95, 'Best Seller'),
  ('Voy ardiendo',     'tote-voy-ardiendo',    'Estampado DTF tipográfico y llama, 100% algodón',12.95,'DTF Premium'),
  ('Las malas vibras', 'tote-malas-vibras',    'Estampado DTF de alta definición, 100% algodón',15.95, 'DTF Premium'),
  ('MORE AMOR',        'tote-more-amor',       'Estampado DTF de alta definición, 100% algodón',15.95, 'DTF Premium'),
  ('LOVE',             'tote-love',            'Estampado DTF de alta definición, 100% algodón',15.95, 'DTF Premium'),
  ('Picante',          'tote-picante',         'Estampado DTF de alta definición, 100% algodón',15.95, 'DTF Premium')
) as v(name, slug, descr, price, badge)
join public.categories c on c.slug = 'tote-bags'
on conflict (slug) do nothing;

-- Vuelta atrás: delete from public.products where slug like 'tote-%';
```

Se usa «100% algodón» y no «orgánico»: el diseño dice «orgánico» en nueve y solo «algodón» en una, y la página de Cuidados dice «natural». Texto a confirmar con Ester.

### SQL 5. Pedidos multipieza y descuentos — ESBOZO, condicionado a D4 y D7, no recomendado aplicarlo aún

```sql
-- Solo si el carrito acaba GUARDANDO pedidos en Supabase (hoy se recomienda que no).
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  stock_item_id uuid references public.stock_items(id),
  quantity integer not null check (quantity > 0),
  unit_price numeric not null check (unit_price >= 0)
);
alter table public.order_items enable row level security;  -- sin política: solo servicio
create index order_items_order_idx on public.order_items (order_id);

-- Solo si D4 se resuelve «en Supabase»:
-- create table public.discounts (id uuid primary key default gen_random_uuid(), code text unique,
--   kind text check (kind in ('percent','fixed')), value numeric not null check (value > 0),
--   min_subtotal numeric default 0, starts_at timestamptz, ends_at timestamptz, is_active boolean default true);
-- alter table public.discounts enable row level security;  -- lectura solo por función, no pública

-- Vuelta atrás: drop table public.order_items; drop table public.discounts;
```

## Impacto en Angular (tras aprobación)

| Fichero | Cambio |
| --- | --- |
| `shared/models/products/products.model.ts` | `badge: string \| null`; exportar `Category` y `Collection`; `Category` con `sort_order` |
| `core/services/products/products.service.ts` | `PRODUCT_QUERY` explícito, `getProductsByCategory`, `getCategories`, `getAvailableStock` lanza, `normalizeProduct` sin mutar |
| `core/services/products/products.service.spec.ts` | casos nuevos; el de «error devuelve []» pasa a «lanza» |
| `features/stock/stock.ts` | captura el error de `getAvailableStock` (estado mínimo; el rediseño es del change 6) |
| `features/**` que construyan `Product` de prueba | añadir `badge: null` en los dobles |
| `shared/consts/products/` | `StockStatus` se mantiene |

## Riesgos / Trade-offs

1. **Aplicar SQL sobre producción.** Aunque pequeño, el índice único parcial y el `REVOKE` pueden fallar o romper algo inesperado. Mitigación: aplicarlo en una rama de Supabase o por bloques, con la comprobación de solo lectura de cada uno y la vuelta atrás escrita.
2. **`REVOKE EXECUTE` sobre `rls_auto_enable`.** Si algo la llama como `anon`/`authenticated` (no se ha encontrado uso en el repo), dejaría de funcionar. Comprobar su cuerpo antes.
3. **Cambiar `getAvailableStock` para que lance** puede dejar `/stock` en blanco si la página no captura el error. Por eso la captura mínima va en el mismo change (tarea 3.3).
4. **Tote bags como filas de `products`** mezclan en `stock-page`/destacados si no se filtra por categoría: `getFeaturedProducts` mostraría tote bags en «Latest Release». Mitigación: el parámetro de categoría (tarea 3.1) y decidir en el change 3/13 si se excluyen.
5. **Insignia fuera de Transloco.** Aceptado mientras sean nombres de marca (D-2).
6. **Datos de producción son marcadores** (`picsum.photos`, nombres inventados). Nada de lo que se construya debe afirmar sobre ellos.

## Decisiones abiertas

| Id | Pregunta | Recomendación |
| --- | --- | --- |
| **D4** | Tipos de descuento, cuándo aplican y si se calculan en cliente o en Supabase | **Cliente**, una constante tipada en el change 7 y sin tabla. El pedido se cierra hablando por WhatsApp: el descuento es una cotización que la clienta confirma, no un cobro automático. La tabla `discounts` (SQL 5) solo se justifica si hay códigos canjeables con control de uso |
| **D6** | Tote bags: ¿filas de `products` o catálogo estático? Precios, fotos y nombres definitivos | **Filas de `products`** con categoría `tote-bags` e insignia (D-1), marcadores hasta que Ester confirme. Si la clienta decide no gestionarlos desde la base, el change 13 los define como constante tipada y SQL 4 no se aplica |
| **D7** | ¿Se elimina Stripe del proyecto? | **Sí**, en un change posterior: quitar `stripe_session` y `'card'` y añadir `'revolut'`. Aquí no se toca |
| — | ¿El stock vive en `stock_items`? | **Sí para joyería** (unidades únicas, ya modelado). **No para tote bags** (bajo demanda) |
| — | ¿El carrito guarda pedidos en Supabase? | **No** en el change 7; mensaje de WhatsApp únicamente. SQL 5 queda como opción |
| — | ¿Se muestran `anillos` y `llaveros` en `/joyeria`? | El diseño no las lista. **Conservarlas en la base** y que el change 5 decida con Ester |
| — | ¿Traducción de nombres de categoría y de insignias? | Categorías **por slug en el cliente**; insignias como texto de la base hasta que se pida inglés |
