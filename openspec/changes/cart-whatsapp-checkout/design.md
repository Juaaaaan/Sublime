# Design

## Context

`CartService` guarda líneas en memoria; `ShippingService` tiene tres métodos con tarifas que nadie confirmó; el panel y el contador de la cabecera ya existen. `catalog-data-model` (design D-6, D-7 y tabla de decisiones) ya recomendó: descuentos sin modelar, tarifa como constante tipada y **no** guardar pedidos en Supabase en el change 7. No se lanza el subagente `data`: no hay lectura nueva ni escritura.

## Decisiones

- **D-1 Envío.** `shared/consts/shipping/shipping.const.ts` con `SHIPPING_FEE_EUR`, `FREE_SHIPPING_FROM_EUR`, `HAND_DELIVERY_TOWNS` y `formatEuro`; `care-shipping.const.ts` conserva solo las horas. `ShippingMethod = 'mainland' | 'hand'`; por defecto `mainland`.
- **D-2 Persistencia.** Clave `sublime.cart.v1` con `{lines:[{product, quantity, max, source}], shipping}`. Se lee en `afterNextRender` (el HTML prerenderizado muestra la cesta vacía en estado «cargando», nunca «vacía» antes de leer) y se escribe en cada cambio, siempre tras `isPlatformBrowser` y `try/catch`. Si el conjunto es ilegible se descarta; una línea inválida o repetida se descarta sola y las demás se conservan. De un producto solo se exigen `id`, `name` y `price`: lo demás puede venir a `null` de la base (`description`, `is_customizable`) y se rellena, también en `normalizeProduct`. La cesta escucha el evento `storage` (solo en navegador) y adopta lo que guarde otra pestaña, incluido vaciar, sin volver a escribir. `source` (`catalogue` | `stock`) dice de dónde sale el límite de la línea y contra qué lectura se contrasta.
- **D-3 Precios guardados.** La cesta guarda una copia del producto. Al abrir `/carrito` se relee el catálogo: actualiza precio y nombre, ajusta cantidades al máximo y retira lo que ya no existe, avisando en una región viva. Una línea de stock sin unidades cuyo producto sigue activo no se retira (D-4). Si la lectura falla se mantiene la copia y se dice que el precio se confirmará por WhatsApp.
- **D-4 Límites.** Línea de `/stock`: máximo = unidades disponibles de ese producto. Línea de `/joyeria`: máximo 10. El máximo viaja en la línea. Una pieza tiene una sola línea y, si entró desde stock, manda el límite de stock aunque después se añada desde `/joyeria`; si una línea de `/joyeria` se vuelve a añadir desde `/stock`, pasa a ser de stock y la cantidad se recorta a sus unidades. Al revalidar, si una línea de stock se ha quedado sin unidades pero el producto sigue activo en el catálogo, pasa a ser por encargo (máximo 10) con un aviso explícito; solo se retira lo que ya no existe en el catálogo.
- **D-4b Importes.** Siempre con dos decimales (`formatEuro`); la forma sin decimales (`formatEuroRule`) solo en la regla «desde 45 €».
- **D-5 Tarjetas.** `ProductCard` y `JewelryCard` reciben una acción por proyección/`output`; no inyectan `CartService`. La página llama al servicio y lo cuenta en `shared/components/cart-notice` (sin texto propio): un aviso fijo fuera de la rejilla, con la región viva solo sobre el texto, enlace a `/carrito`, cierre con botón o Escape devolviendo el foco, sin temporizador, y relleno inferior mientras está abierto. Deja de valer en cuanto la línea cambia (se compara el objeto de la línea). Botón con `app-button`, 44 px de alto.
- **D-6 Mensaje.** `features/cart/utils/cart-message.ts`, puro, con etiquetas ya traducidas; la vista previa y la URL salen de la misma cadena. Ancla `a[appButton]` con `href` reactivo, `target="_blank" rel="noopener noreferrer"`. Texto acotado: con la cesta llena (10 líneas distintas) la URL no supera lo que WhatsApp admite; se comprueba con un test de longitud.
- **D-7 La cesta no se vacía sola** al abrir WhatsApp: la web no sabe si se envió. Hay «Vaciar cesta» (estilo de enlace, al final de la lista) con «Deshacer» mientras la cesta siga como quedó.
- **D-8 Panel.** Subtotal y enlace a `/carrito`. Es un `<dialog>` nativo abierto con `showModal()` (rol de diálogo, resto de la página inerte, foco dentro y devuelto al cerrar), con `aria-modal`, nombre accesible y Escape. Va en un bloque `@defer` de `layout`: con el panel en el paquete inicial el change lo hacía crecer 4,7 kB sobre `develop`, por encima del margen de 3 kB; diferido queda por debajo de `develop`.
- **D-9 Clases dinámicas.** Todo lo que dependa de la cesta difiere entre prerender y cliente: `[attr.class]`.
- **D-10 SEO.** `/carrito` prerenderizada, con título propio y `noindex` si `data.seo` lo admite; si no, se anota para el change 16.

## Riesgos

- Una pieza de stock puede venderse entre que se añade y se pide: el mensaje y la página dicen que la disponibilidad se confirma por WhatsApp.
- El enlace de WhatsApp real no se puede probar en CI: prueba manual del usuario.
