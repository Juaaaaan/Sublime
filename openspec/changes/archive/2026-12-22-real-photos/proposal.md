# Proposal

## Why

La galería «En el taller» y las tarjetas de talleres son recuadros vacíos, y `/tote-bags` no enseña ninguna bolsa. Ya hay fotos reales y las asistentes han dado permiso.

## What Changes

- Portada: las 4 huecos de «En el taller» muestran fotos reales.
- `/talleres`: la tarjeta de Tote Bags muestra una foto. Las otras dos siguen como están: no hay fotos de esos talleres.
- `/tote-bags`: dos entradas de ejemplo pasan a ser los dos diseños con su mockup.
- Las imágenes se publican reducidas, en WebP y sin metadatos.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `home-page`: galería con fotos.
- `workshops-page`: la foto de una tarjeta deja de ser decoración.
- `tote-bags-page`: diseños reales entre los marcadores.

## Fuentes de diseño

Stitch `9596607609026117933` (Home, Talleres, Tote Bags). Fotos: Drive «SUBLIME», carpeta HOME.

## Non-goals

- Pies de foto, carrusel o ampliación de imágenes.
- Fotos de joyería, portada principal, tarjeta «Tote Bags» de la portada o imagen para redes.
- Nombres, precios o catálogo definitivo de tote bags (D6 sigue abierta).

## Decisiones pendientes

Ver «Open Questions» en design.md.

## Impact

`features/home/components/workshop`, `features/talleres`, `features/tote-bags`, `public/images`, i18n es/en (textos alternativos) y sus tests. Toca tres páginas porque el ROADMAP lo definió como un único change de fotos.
