# Tasks

## 1. Datos e imagen

- [x] 1.1 `getCollectionsWithProducts` y `CollectionWithProducts`; specs con cliente simulado (filtro, orden, vacías, error)
- [x] 1.2 URL firmada → pública en `getPrimaryImage`; specs de ambos escenarios
- [x] 1.3 Escribir `supabase/migrations/20261204100000_fix_signed_image_url.sql` (cabecera «propuesta, sin aplicar», consulta previa y vuelta atrás, sin URL con token); no ejecutarlo

## 2. Página

- [x] 2.1 Componente `collection-chapter` (maqueta, foto, descripción traducida con respaldo, número) con specs
- [x] 2.2 Reescribir `Collections` con cabecera y estados cargando, listo, vacío y error; specs, incluido HTML de servidor sin mensaje de vacío
- [x] 2.3 Despliegue de piezas y «Añadir a la cesta»; specs de estado, foco, nombre accesible y cesta
- [x] 2.4 Textos es/en (`collections.*`), borrar componentes, claves e imágenes sin uso, revisar `seo.collections.*`; verificar paridad, `lint` y `build`

## 3. Verificación

- [ ] 3.1 `/colecciones` en `scripts/check-ssr.mjs` (marcadores de i18n) y e2e con la petición `rest/v1/collections` interceptada (datos, error, teclado, 320 px)
- [ ] 3.2 `openspec/ROADMAP.md`: fila 11, textos sin revisar, pendientes de Ester, SQL propuesto
- [ ] 3.3 Pasar `test:coverage` (80 % por fichero), `lint`, `lint:tokens`, `build`, `test:ssr`, `test:e2e` y `build:dev` + `test:e2e:hydration`; `graphify update .`
