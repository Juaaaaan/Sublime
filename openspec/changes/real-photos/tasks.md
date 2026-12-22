# Tasks

## 1. Imágenes

- [x] 1.1 Generar los WebP de las 5 fotos y los 2 mockups con nombres `rc-*`; quitar los JPEG sin usar. Verificar: tamaño menor de 200 kB, sin metadatos, revisados a la vista. Evidencia: 56-137 kB, `webpmux -info` sin EXIF/XMP/ICC, revisados a la vista.

## 2. Portada

- [x] 2.1 Galería con las cuatro fotos y alternativos es/en. Actualizar specs y e2e. Verificar: escenarios del delta y sin desplazamiento de maquetación. Evidencia: specs de portada 134/134 y `e2e/photos.spec.ts` (320 y 1280 px) en verde.

## 3. Talleres

- [x] 3.1 Foto opcional en la tarjeta de taller; usarla en Tote Bags. Actualizar specs. Verificar: tarjeta con foto y sin foto. Evidencia: specs de `features/talleres` en verde (foto en Tote Bags, marco oculto en las otras dos).

## 4. Tote bags

- [x] 4.1 Dos entradas reales con mockup. Actualizar specs y e2e. Verificar: 2 imágenes y 9 recuadros. Evidencia: specs de `features/tote-bags` y `e2e/photos.spec.ts` en verde (2 imágenes, 9 recuadros).

## 5. Integración

- [x] 5.1 `test:coverage`, `lint`, `lint:tokens`, `build`, `test:ssr`, `test:e2e`, hidratación y capturas a 320 y 1280 px. Evidencia: 1485 unitarios (líneas 99,87 %), lint, lint:tokens, build, test:ssr, e2e 459/459, hidratación 9/9 y capturas a 320 y 1280 px sin desbordamiento.

## 6. Correcciones de la revisión

- [x] 6.1 La foto de la tarjeta de Tote Bags no corta cabezas bajo `lg` (caja 4:3; WebP de 1600x1200, menos de 200 kB, sin metadatos). Evidencia: capturas a 390, 768, 1023 y 1280 px y `e2e/photos.spec.ts`.
- [x] 6.2 Las tres primeras tarjetas de `/tote-bags` cargan su foto con `priority` (NG02955). Evidencia: 1487 unitarios, e2e 471/471 e hidratación 12/12 (`e2e/image-ratio.spec.ts`), lint, lint:tokens, build y test:ssr.
