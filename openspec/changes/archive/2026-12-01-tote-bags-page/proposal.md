# Proposal

## Why

La fila 13 del roadmap pide la página `/tote-bags`. Las tote bags son **una de las tres líneas de producto** de Sublime (joyería, tote bags, talleres) y hoy no tienen destino: la tarjeta «Tote bags ilustradas» de la portada no enlaza a nada (decisión D-3 de `home-redesign`: no se enlazan páginas que no existen), la navegación no la lista y `/tote-bags` cae en el comodín de `app.routes.ts` y redirige en silencio a la portada.

El roadmap dice que «el frame solo tiene el título». **Es inexacto respecto a la pantalla de Stitch**, que es la única que existe («Tote Bags - Sublime Craft Art», `21872b191e3e4c0cad57ca86ecc11197`, proyecto `3544349756916163070`): trae una cabecera con título y párrafo, y una sección «Stock Disponible» con **una rejilla de 11 tarjetas**. La estructura es utilizable; los nombres, precios, insignias y fotos son relleno de la IA de Stitch (decisión del 2026-11-25) y **D6 sigue sin resolver**. Este change se propone, por indicación del usuario, **con marcadores de posición** y deja D6 como decisión abierta que se cierra en la revisión.

## What Changes

- **Ruta `/tote-bags`** con `loadComponent`, `data: { seo: 'toteBags' }`, título y descripción por Transloco en es y en, y entrada en `e2e/routes.ts`.
- **Cabecera** con un único `<h1>` («Tote bags») y un párrafo de presentación, centrados.
- **Rejilla de tarjetas** de 3 columnas desde `md:` (1 columna debajo), con la estructura del frame: foto cuadrada, insignia arriba a la izquierda, nombre y descripción a la izquierda, precio a la derecha.
- **Datos como constante tipada** (`TOTE_BAGS`, con `TODO(D6)`), con **11 entradas de relleno** cuyo nombre, descripción, precio e insignia son marcadores y **no se defienden como catálogo** (design D-1). Precio formateado con el mecanismo existente: `currency: 'EUR' : 'symbol' : '1.2-2' : 'es'` → «13,95 €».
- **Tarjeta propia presentacional** `app-tote-bag-card` (design D-2): `app-product-card` no sirve y se explica por qué, con las diferencias exactas.
- **Sin fotos**: la tarjeta pinta el hueco «foto próxima» (D8); las URL de Stitch no son nuestras y no se usan. El campo de imagen es opcional y, cuando llegue, va por `NgOptimizedImage`.
- **Puntos de entrada**: enlace «Tote bags» en la navegación y la tarjeta de tote de la portada pasa a ser un enlace a `/tote-bags` (hoy `route: null`).
- Todo el texto nuevo por Transloco, claves paritarias es/en, y entra en la tabla «texto pendiente de revisión» del roadmap (se hace al implementar; esta propuesta no toca el roadmap).
- Puertas de navegador como en `home-redesign`: medidas de layout, contraste calculado y recorrido con teclado.

## Capabilities

### New Capabilities
- `tote-bags-page`: qué ofrece `/tote-bags` —cabecera con un `<h1>`, rejilla de tarjetas con precio en formato español, estado sin foto, accesibilidad— y qué no debe afirmar (disponibilidad, material, técnica, que se pueda comprar ahí mismo) mientras D6 no esté resuelta.

### Modified Capabilities
<!-- Ninguna. La navegación (`site-navigation`) gana un enlace, pero su spec lista las secciones con
     página sin enumerarlas; si al revisarlo el spec las enumera, pasa a ser una capacidad modificada. -->

## Frames

- Stitch **`21872b191e3e4c0cad57ca86ecc11197`**, «Tote Bags - Sublime Craft Art» (única pantalla de tote bags; **no lleva prefijo WEB** porque no hay otra). Figma equivalente del roadmap: `3:1335`, «WEB Tote Bags».
- HTML y `tailwind.config` leídos verbatim; la configuración del frame es la **obsoleta con serif** (Noto Serif + Manrope) y se ignora: Nunito Sans, tokens de `src/tailwind.css`.
- Cabecera, pie y navegación del frame no son de la página: ya los pone el layout. Se implementa solo el `<main>`. Las dos secciones comentadas del HTML («Personalización» y «Próximo Taller») están vacías y no se implementan.

## Non-goals

- **Esquema de Supabase.** Ni migración ni `apply_migration`: el change 4 `catalog-data-model` es el dueño del esquema (design D-1 deja el SQL propuesto como texto).
- **Carrito, «añadir», WhatsApp o cualquier acción al pulsar una tarjeta** (change 7). Las tarjetas no son accionables hoy (design D-5).
- **Fotos reales** (D8) y personalización de estampado (change 8).
- **Filtros, ordenación, paginación y enlace «Ver todas»** (design D-6).
- **Modificar `app-product-card`** o refactorizar `FeaturedProducts` para compartir tarjeta (se anota como seguimiento).
- Revisión móvil completa (change 15): la rejilla apila en pantallas estrechas y nada más.
- Tokens nuevos en `src/tailwind.css`: no se prevé ninguno.

## Decisiones pendientes

Dependen de Ester; **no se resuelven aquí y no se inventan**:

- **D6 (catálogo).** Qué bolsas existen, con qué nombre, precio, descripción e insignia. Las 11 del frame son relleno.
- **Origen de los datos.** Recomendación: constante tipada ahora, tabla `products` cuando el change 4 la prepare (design D-1).
- **Qué hace pulsar una tarjeta.** Hoy nada (design D-5).
- **Material y técnica.** El frame dice «algodón 100% natural» en la cabecera, «100% algodón orgánico» en diez tarjetas y «100% algodón» en una (MADRIZ); Cuidados dice «natural». «Orgánico» es una afirmación de certificación que nadie ha confirmado. Los marcadores **no afirman material ni técnica por pieza**; la cabecera conserva lo mínimo y se marca para revisión.
- **Insignias** («DTF Premium», «Best Seller», «Edición Especial»): no hay dato que las respalde (design D-4).
- **Título «Stock Disponible»** y enlace «Ver todas» (design D-6).
- **Fotos** (D8).
