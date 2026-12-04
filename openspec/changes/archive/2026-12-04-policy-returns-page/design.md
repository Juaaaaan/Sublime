# Design

## Context

Ver `proposal.md`. Plantilla más cercana: `features/health-care` (página de lectura prerenderizada). Los datos de envío ya viven en `shared/consts/shipping/shipping.const.ts`. La frase de devoluciones es la clave `care.shipping.returns.*`, usada por `shipping-section` y `cart-order`.

## Goals / Non-Goals

**Goals:** una página de texto, un solo sitio donde rellenar los datos, ninguna promesa nueva.

**Non-Goals:** componentes base nuevos, CMS, modal, PDF.

## Decisions

1. **Ruta `/envios-y-devoluciones`**, `data.seo: 'returns'`, feature `features/returns/` con un componente. Alternativa descartada: modal en el carrito (como el diseño), que no se prerenderiza ni se puede enlazar.
2. **Datos en `features/returns/consts/seller.const.ts`**, todos `null`:
   `legalName`, `taxId`, `address`, `returnsEmail` (`string | null`), `returnShippingPaidBy` (`'customer' | 'shop' | null`), `damageNotice` (`{ amount: number; unit: 'hours' | 'days' } | null`). El componente los recibe por un `InjectionToken` con ese valor por defecto, para probar los dos estados. El marcador «Pendiente de rellenar» es una clave de Transloco; los datos reales no se traducen.
3. **Estructura** (del modal de Stitch, como secciones): cabecera; datos de quien vende (`<dl>`); envíos; desistimiento (con modelo de formulario como lista de campos, no un `<form>`); piezas personalizadas; daños y garantía. Se omite «Singularidad y esencia artesanal».
4. **Estilo**: columna `max-w-3xl`, `h1` como en `/cuidados`, secciones en bloques `rounded-lg bg-surface-container-low p-md`, notas con `app-callout`, enlaces de acción con `a[appButton]`. Solo tokens.
5. **`care.shipping.returns.*`** se mantiene como clave compartida; cambia el texto y gana `link`. En `shipping-section` (fondo oscuro) el enlace usa `text-on-primary` y un anillo de foco claro, porque `outline-primary` no se ve sobre `deep-moss`.
6. **Pie**: entrada en `LINKS_FOOTER`; se corrige el comentario de `footer.html`. Los tests que prohíben privacidad y términos se quedan.

## Risks / Trade-offs

- [La página llega a producción con «Pendiente de rellenar»] → enlazada desde pie y carrito, se vería. No fusionar en `main` hasta rellenar los datos; si no se puede esperar, decidir antes de esa fusión.
- [Sin «quién paga» publicado, la ley carga el retorno a la tienda] → rellenarlo antes de vender.
- [Sin datos de quien vende no se cumple la información obligatoria (LSSI art. 10, RDL 1/2007 art. 97)] → mismo bloqueo.
- [Texto legal sin revisar] → que lo lea una gestoría; anotado en el ROADMAP.
- [Paquete inicial ya por encima de 500 kB] → ruta diferida; solo crece el CSS.
