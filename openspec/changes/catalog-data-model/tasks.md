# Tasks

> Ninguna tarea toca la base de datos. El SQL de `design.md` lo revisa y lo aplica el usuario; las tareas que dependen de columnas nuevas se verifican con dobles de prueba, no con Supabase.

## 1. SQL revisable, fuera del código

- [ ] 1.1 Guardar el SQL 1, 1b, 2 y 3 de `design.md` como ficheros fechados en `supabase/migrations/` (un fichero por bloque, con su vuelta atrás en comentario) **sin ejecutarlos**. El 1b (`products.badge`) va en su propio fichero, posterior al 1. Verificación: `git diff --stat` solo muestra ficheros `.sql` nuevos; ninguna llamada a `apply_migration` ni `execute_sql` de escritura en el historial de la sesión.
- [ ] 1.2 Listar en el cuerpo de la PR las comprobaciones de solo lectura previas a cada bloque (imágenes principales duplicadas, cuerpo de `rls_auto_enable`) y quién aplica cada bloque. Verificación: la PR contiene la lista y el usuario confirma por escrito cuáles aplica.

## 2. Modelo de datos en Angular

- [ ] 2.1 Actualizar `products.model.ts`: exportar `Category` y `Collection`, añadir `Category.sort_order` y `Product.badge: string | null` (los dobles de prueba llevan `badge: null` salvo donde se pruebe la insignia). Verificación: `npm run build` y `npm test` en verde; ningún `any`.

## 3. Servicio

- [ ] 3.1 `ProductsService`: sustituir `*` por columnas explícitas (incluida `badge`; `normalizeProduct` la devuelve como `null` si falta), añadir `getProductsByCategory(slug, limit?)` y `getCategories()` (ordenadas por `sort_order`). `getProductsByCategory` solo conoce categorías de joyería; no existe categoría de tote bags. Verificación: specs con cliente simulado que comprueban el filtro por slug y `is_active`, el orden, que una categoría sin piezas devuelve `[]` y que un error de Supabase **lanza**. Cobertura ≥80 %.
- [ ] 3.2 `getAvailableStock()` pasa a lanzar ante error y `normalizeProduct` copia antes de ordenar. Verificación: el spec «should return an empty array when supabase returns an error» se cambia a «should throw…»; un spec comprueba que ordenar las imágenes no muta el array de entrada.
- [ ] 3.3 `features/stock/stock.ts` captura el error y deja un estado mínimo (`hasError`) en lugar de romper la página. Verificación: spec de `Stock` con servicio que rechaza: no lanza y `isLoading` termina en `false`. *Se fusiona aquí, no en el change 6, para que ningún commit deje `/stock` rota.*

## 4. Tests sin red y escenarios del spec

- [ ] 4.1 Spec-guardián (`catalog-fixtures.guard.spec.ts`): falla si algún spec de catálogo contiene los nombres de producto del seed de producción, `picsum.photos` o `supabase.co`. Verificación: el guardián **muerde** (añadiendo temporalmente «Pulsera Copper Current» a un spec, falla) y pasa en el árbol actual.
- [ ] 4.2 Spec de contrato del modelo (`catalog-data-model`): un caso por escenario de «categoría por slug», «tote bags fuera de la base», «pieza con insignia», «pieza sin insignia (`null`)» y «fallo distinguible de estantería vacía». Los de longitud de insignia y de RLS son de base y los comprueba el usuario al aplicar el SQL. Verificación: cada escenario del `spec.md` aplicable al cliente tiene un test con el mismo nombre.

## 5. Cierre

- [ ] 5.1 Informe de la revisión de RLS y de los hallazgos S1–S4, P1, D1 y D2 con su estado (aplicado por el usuario / pendiente). Verificación: tabla en la PR; `get_advisors` de seguridad y rendimiento vuelto a pasar tras aplicar el SQL y resultado pegado tal cual.
- [ ] 5.2 Pasada final: `npm run test:coverage` (≥80 % por fichero tocado), `npm run lint`, `npm run build` y `npm run test:ssr`. Verificación: salida de cada comando en verde.
