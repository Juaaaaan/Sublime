# catalog-data-model Specification

## Purpose
Define qué garantiza el catálogo de Sublime (categorías, productos, imágenes y disponibilidad) y cómo lo lee la web, de modo que las páginas de joyería, stock y carrito se apoyen en un modelo íntegro y seguro.

## Requirements

### Requirement: The catalogue covers every category the design shows

El catálogo SHALL contener las categorías `pendientes`, `colgantes`, `pulseras`, `earcuff` y `chokers`, cada una con un `slug` único y un orden de presentación. Las categorías existentes que el diseño no muestra (`anillos`, `llaveros`) SHALL conservarse, no borrarse.

#### Scenario: A jewellery category is requested by slug
- **WHEN** el servicio pide los productos de la categoría `earcuff`
- **THEN** devuelve solo piezas activas de esa categoría, y una lista vacía (no un error) si no hay ninguna

#### Scenario: Categories are shown in a defined order
- **WHEN** se listan las categorías
- **THEN** salen en el orden de presentación definido, no en el de inserción

#### Scenario: Tote bags are not catalogue rows
- **WHEN** se piden las categorías o los productos destacados
- **THEN** no aparece ninguna categoría `tote-bags` ni producto de tote bag, porque ese catálogo es una constante de la web

### Requirement: Product data is internally consistent

La base SHALL rechazar precios negativos, slugs duplicados y más de una imagen principal por producto.

#### Scenario: Two primary images for one product
- **WHEN** se intenta marcar una segunda imagen como principal para el mismo producto
- **THEN** la base lo rechaza

#### Scenario: Negative price
- **WHEN** se intenta guardar un producto con precio negativo
- **THEN** la base lo rechaza

### Requirement: A jewellery piece may carry a badge

Un producto SHALL poder llevar una insignia opcional de entre 1 y 24 caracteres, o ninguna. El modelo de la web SHALL exponerla como `badge: string | null`.

#### Scenario: Piece with a badge
- **WHEN** el servicio devuelve un producto cuya fila tiene insignia
- **THEN** el producto expone el texto en `badge`

#### Scenario: Piece without a badge
- **WHEN** el servicio devuelve un producto cuya fila no tiene insignia
- **THEN** `badge` es `null`, no `undefined` ni cadena vacía

#### Scenario: Badge outside the allowed length
- **WHEN** se intenta guardar una insignia vacía o de más de 24 caracteres
- **THEN** la base lo rechaza

### Requirement: Availability is stated per unit for unique pieces

La disponibilidad de una pieza única SHALL derivarse de sus unidades en stock con estado `available`. Una unidad `sold` o `reserved` NO SHALL ofrecerse como disponible.

#### Scenario: Sold unit
- **WHEN** una unidad pasa a `sold`
- **THEN** deja de devolverse en la consulta de stock disponible

#### Scenario: Query failure is distinguishable from an empty shelf
- **WHEN** la consulta de stock falla
- **THEN** el servicio lanza un error, de modo que una caída de Supabase no se vea como «no hay stock»

### Requirement: Public reads expose only what the web shows

Con la clave pública (`anon`), la base SHALL devolver únicamente productos activos, las imágenes de esos productos, categorías, colecciones activas y unidades de stock disponibles de productos activos. NO SHALL devolver pedidos ni encargos.

#### Scenario: Inactive product
- **WHEN** un producto se desactiva
- **THEN** ni él, ni sus imágenes, ni sus unidades de stock son legibles con la clave pública

#### Scenario: Orders are not readable
- **WHEN** se consulta `orders` o `custom_orders` con la clave pública
- **THEN** no se devuelve ninguna fila

### Requirement: The browser never writes catalogue data

Con la clave pública, la base SHALL denegar `INSERT`, `UPDATE` y `DELETE` sobre `categories`, `collections`, `products`, `product_images` y `stock_items`, tanto por política como por privilegio. La inserción en `orders` y `custom_orders` SHALL limitarse a filas en estado inicial (`pending` / `pending_review`) con importes no negativos.

#### Scenario: Write attempt with the public key
- **WHEN** se intenta modificar un producto con la clave pública
- **THEN** la operación falla

#### Scenario: Forged paid order
- **WHEN** se intenta insertar un pedido con `order_status = 'paid'`
- **THEN** la base lo rechaza

### Requirement: Catalogue tests do not depend on remote data

Los tests de `ProductsService` y de las páginas que lo consumen SHALL ejecutarse sin red y NO SHALL afirmar nombres, precios ni imágenes que procedan de Supabase.

#### Scenario: Offline test run
- **WHEN** se ejecuta la batería de tests sin conexión
- **THEN** los tests de catálogo pasan, porque usan datos de prueba propios

### Requirement: Signed image addresses are served from their public address
Cuando la imagen principal esté guardada como URL firmada de Storage, la web SHALL pedirla por su URL pública equivalente, sin token. Las demás direcciones NO SHALL cambiar de ruta.

#### Scenario: Signed address
- **WHEN** la imagen guardada es una URL `/storage/v1/object/sign/<bucket>/<fichero>?token=…`
- **THEN** se pide `/storage/v1/object/public/<bucket>/<fichero>`

#### Scenario: Other address
- **WHEN** la imagen es una URL externa o ya pública
- **THEN** su ruta no cambia
