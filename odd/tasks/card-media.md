# Refactor: pieza de foto compartida (`app-card-media`)

## Objetivo
Quitar la duplicación de la foto de producto entre las cuatro tarjetas (`ProductCard` de stock, tarjeta de la portada en `FeaturedProducts`, `ToteBagCard`, `JewelryCard`) con un primitivo compartido, **sin cambio visual**.

## Problema
Cada tarjeta repite: contenedor con proporción, `NgOptimizedImage` con `fill`, `sizes`, `priority` (dos ramas por NG02953), respaldo traducido cuando no hay foto o falla, estado de URL rota y ranura de insignia.

## Alcance
- Nuevo `src/app/shared/components/ui/card-media/` (`app-card-media`): inputs `src`, `alt`, `fallback` (texto ya traducido), `aspect` (`'4/5' | 'square'`), `sizes`, `priority`; `<ng-content>` para la insignia; gestiona fallo de carga con la URL rota como señal.
- Migrar las cuatro tarjetas. `ToteBagCard` usa imagen local con `width/height`: soportar `fill` o dimensiones fijas sin cambiar su resultado.
- Fuera de alcance: marco/cuerpo de las tarjetas, `app-button` en modo ancla, CTA de WhatsApp, precio, cualquier cambio de diseño o de claves i18n.

## Restricciones
Reglas del repo (OnPush, `input()`, sin `standalone`, tokens sin hex ni valores arbitrarios, texto solo por `input()`/`ng-content` ya traducido). No tocar `angular.json`, `tsconfig*`, `eslint.config.*`, `.gitignore`, `package.json`. Sin Supabase por MCP. Nunca `--no-verify`.

## Tareas
- [x] 1. Crear `app-card-media` con spec (foto, sin foto, foto rota que se reintenta al cambiar `src`, `priority` sin NG02953 al cambiar, insignia proyectada, alt). Verificación: spec en verde, cobertura 100 % del fichero.
- [x] 2. Migrar `JewelryCard` y `ProductCard` (stock). Verificación: sus specs y `e2e/jewelry-layout.spec.ts` y e2e de stock siguen en verde sin editar aserciones de medidas.
- [x] 3. Migrar la tarjeta de `FeaturedProducts` y `ToteBagCard`. Verificación: sus specs, `e2e/contrast.spec.ts` y el e2e de tote-bags sin editar medidas.
- [x] 4. Pasada final: `npm run lint`, `lint:tokens`, `test:coverage`, `build`, `test:ssr`, `test:e2e`, `graphify update .`. Medir en navegador que la caja de la foto de las cuatro páginas es idéntica a `develop` (ancho/alto a 1440 y 390).

## Verificación / progreso
- Tareas 1-4 hechas. Cobertura del 100 % en `card-media`, `product-card`, `jewelry-card`, `featured-products` y `tote-bag-card`.
- lint, lint:tokens, test:coverage (1093 tests), build y test:ssr en verde. `test:e2e` (sin @dev): 132 pasan; falla solo `contrast.spec` «home a 390px» (texto sobre foto), que falla igual en `develop`.
- Medicion en navegador (1440 y 390; /, /stock, /tote-bags, /joyeria) contra un build de `develop`: caja de la foto, radio, fondo, margen y tamaño de la `<img>` identicos. Solo cambia el orden de las clases de la `<img>`.
- Editado por la estructura (la caja pasa de `div` a `app-card-media`): selectores en `featured-products.spec`, `tote-bag-card.spec` y `e2e/layout.spec.ts`; ninguna medida.

## Siguiente paso
Revisar y abrir la PR a `develop`.
