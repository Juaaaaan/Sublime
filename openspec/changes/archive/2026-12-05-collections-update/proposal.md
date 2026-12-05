# Proposal

## Why

`/colecciones` es texto fijo: dos capítulos inventados que no leen la base, dos botones que no hacen nada, dos `<h1>`, afirmaciones de materiales sin confirmar y textos alternativos escritos en inglés en el marcado. La base ya tiene dos colecciones activas con cinco piezas.

## What Changes

- **BREAKING** (contenido): `/colecciones` pinta las colecciones activas de Supabase que tengan piezas activas, en capítulos alternos como el diseño.
- Cada capítulo tiene un botón que despliega sus piezas en la misma página, con la tarjeta de producto y «Añadir a la cesta».
- Se retiran los capítulos escritos a mano, sus viñetas y etiquetas («Plata bañada en oro», «UV resistente»…) y la banda de materiales («resina que no amarillea», «resina de origen biológico», «huertos locales»): nadie las ha confirmado (mismo criterio que D12).
- La descripción de cada colección se traduce por Transloco según su `slug`; una colección sin traducción muestra la de la base. Los nombres no se traducen.
- La foto del capítulo es la de su primera pieza con imagen.
- Se corrige la foto rota de «Pendientes Botanical Drops»: una URL firmada de Storage se convierte en su URL pública.
- `/colecciones` entra en `test:ssr` y gana pruebas e2e.

Diseño: pantalla de Stitch «Colecciones - Sublime Craft Art (Updated)» (`1556ec74371e44a6aa49ec888b585af0`), elegida por el usuario el 2026-12-04; corresponde al frame de Figma `3:3251` «Colecciones (Updated)», no leído (sin cuota).

## Non-goals

- Rutas por colección, enlaces con `#slug`, filtros.
- Columnas nuevas en Supabase (`description_es`, `sort_order`, imagen de colección).
- Aplicar SQL: la corrección del dato de la imagen se propone como fichero.
- Navbar, pie (sus enlaces de materiales no existen en el diseño propio) y Angular 22.

## Decisiones pendientes

- Ester: confirmar que «Ethereal Petals» y «Oceanic Depths» y sus descripciones son reales (la descripción de la primera en la base dice que cada pieza alberga una flor; incluye un anillo y un llavero). Por decisión del usuario (2026-12-05) la traducción de «Ethereal Petals» difiere a propósito de la base y usa una frase neutra; Ester aún debe confirmarlo. El texto de la base no cambia y se vería si se quitara la clave.
- El usuario: aplicar o no `supabase/migrations/20261204100000_fix_signed_image_url.sql`.

## Capabilities

### New Capabilities
- `collections-page`: contenido, estados y comportamiento de `/colecciones`.

### Modified Capabilities
- `catalog-data-model`: las imágenes guardadas con URL firmada se sirven desde su URL pública.

## Impact

`features/collections/**`, `shared/components/intro-page-section` (se borra), `ProductsService`, `products.model.ts`, `public/i18n/{es,en}.json`, imágenes e iconos que queden sin uso, `scripts/check-ssr.mjs`, `e2e/`, `supabase/migrations/` (fichero propuesto), `openspec/ROADMAP.md`. Sin dependencias.
