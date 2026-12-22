# Design

## Context

`/personaliza` es un formulario reactivo de dos campos. `app-radio-group` tiene `card` (rejilla fija de 3) y `list`; no hay selector de muestras. Los colores solo pueden declararse como tokens en `src/tailwind.css`.

## Goals / Non-Goals

Ver proposal.md. Se conservan: no afirmar que se ha enviado, aviso antes del botón, nada almacenado.

## Decisions

1. **Opciones como datos** (`consts/`): piezas, fornituras y 30 pigmentos con clave i18n, familia y clase literal `bg-mica-*`.
2. **30 tokens `--color-mica-*`** (más oro y plata) en `@theme`, con los valores del diseño. Nada de `[style]` con hex; `lint:tokens` detecta una clase mal escrita.
3. **Todo son radios.** `app-radio-group` gana columnas configurables y una variante `swatch` (muestra decorativa más nombre visible). Los colores son **un solo grupo** con subtítulos por familia: una parada de Tab y una elección. Alternativa descartada: chips con `aria-pressed`, 31 paradas de Tab.
4. **Plegado:** verdes y azules/morados visibles (12); las otras tres familias (18) tras un botón con `aria-expanded`.
5. **Resumen** en la columna lateral, bajo la foto, sin controles ni región viva (cada radio ya se anuncia).
6. **Teléfono:** se mueve la validación de `features/contact` a `shared` en lugar de importar entre features. `app-input` gana `autocomplete`.
7. **Lector de pantalla en la cesta:** quitar `empty:hidden` de la región de `cart-coupon` sin dejar hueco visible.

## Risks / Trade-offs

- Las muestras no reproducen el pigmento real → aviso orientativo y nombre en el mensaje.
- Muestras claras o transparentes bajo 3:1 → borde `outline` en todas.
- Página larga en móvil → colores plegados.
- Muchos tests existentes dependen del formulario antiguo → se reescriben en la misma sección que el cambio.
- Presupuesto del bundle → la página es diferida.

## Migration Plan

Sin datos. Revertir es revertir la PR.

## Open Questions

Valores por defecto a confirmar al aprobar:
1. Sin plazos ni las propiedades del metal no confirmadas; tampoco «acero inoxidable hipoalergénico»: la web no lo publica en ningún sitio y los tests de `/cuidados` lo prohíben.
2. Se incluye «Tocados y diadema» (revisa D11 solo en este formulario).
3. No se copia «Las tote bags no se personalizan»: contradice `/cuidados` y la respuesta del usuario de que las personalizadas siguen existiendo. Solo se enlaza a `/tote-bags`.
4. Nombre obligatorio; teléfono e idea opcionales.
