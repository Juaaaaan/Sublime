# Design

## Context

Página prerenderizada y servida por Vercel; las rutas desconocidas van a la portada.

## Goals / Non-Goals

Ver proposal.md.

## Decisions

1. **Redirección doble:** `redirectTo` en `app.routes.ts` (navegación y servidor propio) y redirección permanente en un `vercel.json` nuevo, para que buscadores reciban un 308 y no una página intermedia.
2. **Se borra, no se oculta:** el código queda en git si Ester la quiere recuperar.
3. **`getCollectionsWithProducts`** y su tipo se borran si nada más los usa.

## Risks / Trade-offs

- `vercel.json` solo se comprueba de verdad tras publicar.
- El menú pasa a seis enlaces → comprobar el ancho a 1280 px.

## Migration Plan

Sin datos. Revertir es revertir la PR.

## Open Questions

Ninguna.
