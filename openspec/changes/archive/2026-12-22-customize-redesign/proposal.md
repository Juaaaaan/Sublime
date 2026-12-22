# Proposal

## Why

`/personaliza` solo pide una categoría y un texto libre, así que Ester tiene que preguntar por WhatsApp la pieza, el acabado y el color. El diseño nuevo recoge esos datos de entrada.

## What Changes

- Categorías Joyería y Accesorios. **BREAKING**: desaparece «Tote bags» del formulario.
- Tipo de pieza: pendientes, colgantes, choker, pulseras, earcuff, tocados y diadema; en accesorios, llavero con inicial o botánico.
- Fornitura dorada o plateada.
- Carta de 30 colores de mica por familias, más transparente (por defecto).
- Nombre (obligatorio), teléfono y la idea (opcionales).
- Resumen del encargo en la columna lateral y mensaje de WhatsApp con todos los datos.
- Privacidad y SEO actualizados.
- Arreglo pendiente del change 19: el aviso de cupón de `/carrito` se anuncia a lectores de pantalla (commit aparte).

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `customize-page`: campos, colores, resumen, mensaje y privacidad.

## Fuentes de diseño

Stitch `9596607609026117933`, «WEB Personaliza tu Pieza». No hay frame de Figma.

## Non-goals

- Subida de fotos, guardado del borrador, precios o envío a otro destino que WhatsApp.
- Plazos («3 a 5 días», «48 h») y propiedades del metal no confirmadas («sin níquel», «no pierde color», «resistente al agua»).
- Cambiar las tote bags de `/cuidados`, talleres o `/tote-bags`.

## Decisiones pendientes

Ver «Open Questions» en design.md.

## Impact

`features/customize`, `shared/components/ui/radio-group` (variantes nuevas), `src/tailwind.css` (tokens de color), i18n es/en, texto de privacidad, e2e y marcadores SSR. Sin Supabase ni dependencias.
