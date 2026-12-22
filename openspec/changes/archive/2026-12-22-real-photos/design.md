# Design

## Context

La galería y las tarjetas de talleres pintan recuadros de color; `ToteBag` ya admite `image`. No hay cargador de imágenes: cada fichero se sirve tal cual.

## Goals / Non-Goals

Ver proposal.md. Se conservan las proporciones y la rejilla actuales, salvo la tarjeta de taller con foto, que pasa a 4:3 por debajo de `lg` para no cortar cabezas.

## Decisions

1. **Reparto:** sala horizontal (16/10), manos sobre una bolsa (4/3), bandeja de pegatinas (cuadrado), grupo en la mesa (16/10). La foto vertical, recortada a la mesa, va en la tarjeta de Tote Bags de `/talleres`.
2. **Ficheros:** WebP, unos 1400 px de ancho en la galería y 800 px en las bolsas, por debajo de 200 kB, sin metadatos (`cwebp` ya los descarta). Los originales no entran en git.
3. **`NgOptimizedImage` con `fill`** dentro del marco actual y diferida en la galería y en talleres. En tote bags usa `width`/`height`, con `priority` en la primera fila. La foto de talleres se publica a 1600×1200.
4. **Tote bags:** sustituyen a los marcadores 01 y 03, que ya tienen el precio del diseño (13,95 €).

## Risks / Trade-offs

- Personas reconocibles: permiso confirmado por el usuario el 2026-12-22; si alguien lo retira, hay que cambiar la foto.
- Los colores de las fotos son más vivos que la paleta → no se retocan.
- Muchos tests fijan «sin imagen» → se actualizan en la misma sección.

## Migration Plan

Sin datos. Revertir es revertir la PR.

## Open Questions

1. La bolsa dice «HO-HO-HOGWARTS»; Hogwarts es marca de Warner Bros. Publicarla para vender puede acabar en una reclamación. **Resuelta el 2026-12-22:** el usuario aprueba publicar las dos bolsas.
2. El precio de las dos bolsas (13,95 €) sale del diseño, sin confirmar por Ester.
