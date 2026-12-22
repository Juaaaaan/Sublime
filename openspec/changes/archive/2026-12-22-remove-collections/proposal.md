# Proposal

## Why

Ester retira la página Colecciones.

## What Changes

- **BREAKING**: desaparece `/colecciones`; la dirección antigua redirige a `/joyeria`.
- Menú y pie sin el enlace; la columna del pie pasa de «Colecciones & Servicios» a «Servicios».
- El botón principal de la portada («Ver joyería») y el enlace de «El oficio como calma» llevan a `/joyeria`.
- Se borran el código, los textos, el SEO, la entrada del sitemap y las pruebas de la página.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `collections-page`: se retira entera.
- `site-navigation`: la dirección antigua lleva a Joyería.

## Non-goals

- Tocar Supabase: las colecciones siguen en la base de datos.
- Rediseñar la portada, el menú o el pie más allá de quitar el enlace.

## Decisiones pendientes

Ninguna: el destino (Joyería) lo confirmó el usuario el 2026-12-22.

## Impact

`app.routes.ts`, `vercel.json` (nuevo), navegación, portada, `features/collections`, `ProductsService`, i18n es/en, sitemap, `check-ssr`, tests y e2e.
