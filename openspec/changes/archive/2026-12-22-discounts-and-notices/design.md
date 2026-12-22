# Design

## Context

No hay ningún código de descuento. `app-modal` se eliminó; el único diálogo es el panel de la cesta (`dialog[appModalDialog]`). La cabecera es `fixed` con `--spacing-header` asumido en varios sitios. Margen de paquete inicial: unos 46 kB.

## Goals / Non-Goals

Ver proposal.md. Objetivo técnico: cero cambios en el HTML prerenderizado por fecha y sin mover la cabecera.

## Decisions

1. **Reglas en una constante y un servicio de fecha.** `PROMOTIONS` (código, porcentaje, fecha) y un `PromotionsService` que calcula día y mes con `Intl.DateTimeFormat` en `Europe/Madrid`, solo tras el primer render, con un reloj inyectable para tests. Se reevalúa al construir el pedido. Alternativa descartada: Supabase, sin valor mientras nada se cobra en la web.
2. **El cupón vive en memoria** (señal en un servicio). Sobrevive a la navegación, no a una recarga. Evita cambiar `sublime.cart.v1`, la sincronización entre pestañas y la política de privacidad.
3. **Base del descuento:** subtotal de productos, redondeado con `roundToCents`. El envío gratis se decide con el subtotal sin descontar, a favor de la clienta.
4. **Cupón solo en `/carrito`.** El panel lateral no cambia: su spec dice que solo muestra subtotal.
5. **Barra dentro del flujo**, al principio de `<main>`, no dentro de la cabecera. Así no cambia `--spacing-header`. Solo aparece un día al año, así que se acepta el salto de diseño.
6. **Pop-up** en `@defer`, sobre `<dialog>` nativo con `appModalDialog`. El descarte se guarda en memoria: una recarga lo vuelve a mostrar. No se abre con el panel o el menú abiertos (comparten el bloqueo de scroll) ni en `/carrito`.
7. **`BIENVENIDA` se anuncia junto al campo de cupón.** Si no, nadie lo conocería.
8. **Regalo del viernes** según el día en que se compone el pedido; aviso en `/carrito`, no en `/talleres` (su spec prohíbe fechas).
9. **Instagram** se corrige en la constante del pie; el dominio `sublimecraftart.es` no se toca.

## Risks / Trade-offs

- Cualquiera puede escribir `BIENVENIDA` varias veces → Ester lo valida al confirmar.
- El reloj del dispositivo manda → un reloj falseado activa el cupón; Ester ve la fecha del mensaje.
- `cart.spec.ts` prohíbe «ester» y la subcadena «24» en texto y mensaje → redactar sin nombre y revisar los importes de las fixtures.
- El pop-up no se puede ver fuera del día → test e2e con reloj simulado y captura.
- `LEGAL_LAST_UPDATED` es común a las tres páginas legales → se actualiza.

## Migration Plan

Sin datos ni configuración. Desplegar antes del 27 de enero. Revertir es revertir la PR.

## Open Questions

Ninguna que bloquee: las decisiones 2, 3, 6, 7 y 8 son valores por defecto que se confirman al aprobar.
