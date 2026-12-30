# Fotos nuevas: tote bags, choker y earcuff

**Objetivo:** `/tote-bags` muestra solo las cuatro bolsas reales; `/personaliza` enseña la foto del modelo al elegir choker o earcuff.
**Problema:** hay nueve marcadores en la rejilla y Personaliza solo tiene foto propia para pendientes.
**Alcance:** constantes, plantillas, i18n, imágenes, tests y specs de OpenSpec. Fuera: Supabase y `/joyeria`.
**Restricciones:** precio de las bolsas nuevas = 13,95 € (el de las otras dos, sin confirmar).

- [x] 1. Tote bags: cuatro reales, sin marcadores (tests y spec al día).
- [x] 2. Personaliza: modelos de choker (Astral, Caramelo, Ámbar) y earcuff (Nyx), en resumen y borrador de WhatsApp.

**Verificación (2026-12-30):** `npm test`, `lint`, `lint:tokens`, `build`, `test:ssr` y e2e (con las 10 expectativas de tote bags actualizadas y repetidas) en verde; capturas revisadas a 1280 y 390px.
**Siguiente paso:** push y PR (el usuario). Pendiente de Ester: precio e insignia de las bolsas.
