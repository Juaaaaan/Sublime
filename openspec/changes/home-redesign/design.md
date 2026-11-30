# Design

## Context

Motivación en `proposal.md` → *Why*. Lo que hace falta saber:

- La portada actual implementa el frame **descartado** (`3:2`): `Hero`, `CategoryTabs`, `FeaturedProducts` y `BrandStory` (`src/app/features/home/`). Los 5 `.scss` están a 0 bytes.
- `CategoryTabs` no usa ninguna clave de i18n y lleva 5 etiquetas y 2 imágenes en duro; `BrandStory` tampoco usa ninguna.
- `ProductsService.getFeaturedProducts(3)` consulta Supabase y **devuelve `[]` en silencio** ante error (`products.service.ts:27-29`): una caída se ve igual que un catálogo vacío.
- No hay caché: cada montaje de la sección vuelve a consultar.
- `CartService` no lo inyecta la portada.
- Primitivos disponibles tras los changes 1 y 2: los 9 de `ui/` más `product-card`, `intro-page-section` y `cart-drawer`. **No hay** tarjeta de contenido genérica (imagen + título + texto + enlace), ni componente de icono, ni dependencia de iconos.
- Tokens: existe la escala completa de tipografía hasta 48px, espaciado `xs/sm/md/lg/xl` (8/16/24/48/80), `gutter`, `margin-safe`, `section-gap`, la paleta MD3 y dos sombras. **No existe** tamaño por encima de 48px, ni escalón entre 24 y 48, ni tokens de proporción —`aspect-4/5`, `h-125` y `h-100` van en duro hoy.

## Las medidas del frame

**Leídas, y no desde Figma.** El MCP de **Stitch** está configurado en el proyecto y es mejor
fuente: devuelve el **HTML entero de la pantalla con su `tailwind.config`**, es decir los valores
tal cual, sin nodos que interpretar. La cuota de Figma deja de bloquear este change.

Fuente: proyecto `3544349756916163070`, pantalla `a825d7c06f4e4035ba82d79ec727813d`
(«Home - Sublime Craft Art (Nueva Propuesta)», 2560×9200), leída con `download_file` sobre
`projects/<id>/screens/<id>/fileEntries/html`. Todo valor de abajo sale de ese HTML.

Aviso para quien vuelva aquí: el `designTheme` que devuelve `list_projects` **está obsoleto**
—dice Noto Serif + Manrope sobre crema— y no es el de esta pantalla. El tema real va dentro del
HTML y coincide con `src/tailwind.css`.

### Escala del diseño, y dónde no coincide con la nuestra

| Clase en el diseño | Valor real allí | Nuestro token |
| --- | --- | --- |
| `headline-xl` | 48px / 700 / `-0.03em` / lh 1.1 | `text-h1` (lh 1.08, tracking `-0.025em`) |
| `headline-lg` | 32px / 600 / `-0.02em` / lh 1.2 | `text-h2` ✅ |
| `headline-lg-mobile` | 28px / 600 / lh 1.2 | `text-h2-mobile` ✅ |
| `headline-md` | 24px / 600 / lh 1.3 | `text-h3` (lh 1.4) |
| `body-lg` / `body-md` | 18px / 16px, lh 1.6 | `text-body-lg` / `text-body-md` ✅ |
| `label-md` | 14px / **700** / `0.05em` | `text-label-md` + `tracking-label-md`, peso 600 |
| `label-sm` | 12px / **800** / `0.1em` | `text-label-sm` + `tracking-eyebrow`, no `tracking-label` |

**El radio es la trampa.** El diseño redefine la escala de Tailwind, así que los nombres
engañan: `rounded-lg` son **4px**, `rounded-xl` **8px** y `rounded-full` **12px — no es una
píldora**. Solo `rounded-2xl` conserva el valor por defecto, 16px.

| En el diseño | Valor | Nuestro token |
| --- | --- | --- |
| `rounded` | 2px | `rounded-field` ✅ |
| `rounded-lg` | 4px | `rounded` (4px) ✅ |
| `rounded-xl` | 8px | `rounded-lg` ✅ |
| `rounded-full` | 12px | `rounded-chip` ✅ |
| `rounded-2xl` | 16px | **no existe** → D-7 |

Espaciado del diseño: `gutter` 24px, `margin-safe` 32px, `container-max` 1200px,
`section-gap` 80px, `unit` 4px. Los tres primeros y `section-gap` son los nuestros. Lo que el
marcado usa además son múltiplos de 4 sueltos (`py-20` = 80px, `mt-16` = 64px, `gap-8` = 32px),
que se traducen abajo sección por sección.

### 1. Hero

| Qué | Valor |
| --- | --- |
| Sección | `max-w-[1200px]`, `px-gutter`, padding vertical 32px móvil / 64px desktop |
| Rejilla | 12 columnas, gap 32px (48px en `lg`); texto **7 col**, visual **5 col** |
| Antecabeza | píldora `px-3 py-1.5` (12/6px), radio 12px, `bg-forest-mist/50`, `label-sm`, margen inferior 24px, con punto de 6px |
| h1 | `headline-xl` 48px/700, `leading-[1.08]`, `max-w-2xl`, `text-deep-moss` |
| Entradilla | 24px arriba, `body-lg` 18px **peso 300**, `text-on-surface-variant`, `max-w-xl` |
| CTA | 32px arriba, gap 16px; `px-8 py-4` (32/16px), radio 4px, `label-md` mayúsculas, `duration-300`. Primario `bg-deep-moss text-ivory-surface`; secundario `border-deep-moss/30` |
| Cifras | 48px arriba, 24px de padding superior sobre filete `border-forest-mist/60`, gap 32px; número `headline-md` 24px bold, etiqueta `label-sm` |
| Visual | imagen principal 9 col, **alto 400px**, radio 16px; tarjeta de tote 7 col desde la 6, **solapada -96px**, radio 8px, `rotate-1`, padding 8px, imagen 220px; sello 96×96 radio 8px, `-bottom-4 -left-6` |

### 2. Manifiesto «¿Qué es SUBLIME?»

| Qué | Valor |
| --- | --- |
| Sección | `bg-ivory-surface`, padding vertical **80px** (`py-20`) **y margen superior 32px** (`mt-8`) — son dos cosas distintas, el marcado trae las dos. El margen deja ver el lienzo blanco entre el hero y el bloque marfil: es separación por color, no ritmo de sección |
| Rejilla | izquierda 5 col, derecha 7 col, gap 48px |
| Antecabeza | `label-sm`, tracking `0.25em`, `text-sage-leaf` (decorativo, va sobre marfil) |
| h2 | **`headline-xl` 48px**, no 32px: el manifiesto titula como el hero |
| Filete | 24px arriba, 64×2px, `bg-deep-moss/30` |
| Cita | 24px arriba, `body-lg` **itálica** peso 300, `text-deep-moss` |
| Firma | 8px arriba, `label-md`, `text-secondary` |
| Columna derecha | dos párrafos separados 24px: `body-lg` y `body-md` |
| Tres pilares | 64px arriba, 48px de padding sobre filete `border-forest-mist`, gap 32px; tarjeta `p-6` (24px) radio 8px `bg-surface-container-lowest`; caja de icono 48×48 radio 4px `bg-forest-mist/50`, 20px abajo; h3 `headline-md`; texto 12px arriba `body-md` |

### 3. «Nuestras Creaciones»

| Qué | Valor |
| --- | --- |
| Sección | padding vertical 80px, `max-w-[1200px] px-gutter` |
| Cabecera | 48px abajo; antecabeza `label-sm` tracking `0.2em` `text-secondary`; h2 `headline-xl`; texto `body-md`; el frame pide `max-w-md` (448px), **imposible aquí** —`--spacing-md` ensombrece a `--container-md` y compila a **24px**, medido en el navegador—, así que va con `max-w-lead` (576px): 128px más ancho, preferible a acuñar un token por cada anchura |
| Rejilla bento | 12 columnas, gap 32px |
| Tarjetas 1 y 2 | **7 col** y **5 col**; radio 16px, `bg-forest-mist/20`; imagen **alto 320px**; distintivo `top-4 left-4`, `px-3 py-1`, radio 12px, `bg-surface-container-lowest/90`; cuerpo `p-8` (32px); h3 `headline-lg` 32px; texto 12px arriba `body-md`; etiquetas 16px arriba, gap 8px, `px-3 py-1`, radio 12px, `bg-surface-container-highest`, 12px peso 600; enlace 32px arriba sobre 24px de padding y filete, `label-md` mayúsculas |
| Tarjeta 3 (talleres) | **12 col**, `bg-deep-moss text-ivory-surface`, rejilla 7+5 col, gap 24px; izquierda `p-8` móvil / `p-12` (48px) desktop; h3 **`headline-xl` 48px**; texto 16px arriba `body-lg` `text-forest-mist` peso 300; CTA `px-8 py-3.5` (32/14px) radio 4px `bg-ivory-surface text-deep-moss`; derecha alto 280px móvil, completo en `lg` |

### 4. Rejilla de proceso

| Qué | Valor |
| --- | --- |
| Sección | `bg-forest-mist/20`, padding vertical 80px |
| Cabecera | centrada, `max-w-2xl`, 48px abajo; antecabeza tracking `0.25em`; h2 `headline-xl`; texto 16px arriba `body-md` |
| Píldora social | 24px arriba, gap 16px, `p-1.5 pr-6`, radio 12px, `bg-surface-container-lowest`; avatar 40×40 radio 12px `bg-deep-moss` |
| Rejilla | 2 col móvil / **4 col** desktop, gap 16px; pieza **`aspect-[4/5]`** radio 8px; velo `bg-deep-moss/30` al pasar por encima; pie `bottom-3 left-3`, **11px** mayúsculas |
| CTA final | 40px arriba, `px-8 py-3` (32/12px), radio 4px, `bg-deep-moss` |

### 5. Banda de garantías

| Qué | Valor |
| --- | --- |
| Sección | padding vertical **64px**, filete superior `border-forest-mist/60`, `bg-surface-container-lowest` |
| Rejilla | 3 columnas, gap 32px |
| Elemento | fila con gap 16px, `p-4` (16px); caja de icono `p-3` (12px) radio 4px `bg-forest-mist/40` |
| Título | **18px peso 600** — no es `headline-md` pese a la clase: el marcado lo pisa con `text-[18px]` |
| Texto | 6px arriba, `body-md` |

### Lo que el diseño pide y nuestras reglas prohíben

Estas no se copian; se traducen. Son la razón de que implementar «a ojo» desde la captura
habría metido clases que `npm run lint:tokens` o la revisión rechazan:

| En el diseño | Por qué no vale | Traducción |
| --- | --- | --- |
| `shadow-lg`, `shadow-xl`, `shadow-md` | sombras pesadas, prohibidas | `shadow-ambient` donde haga falta elevación; en el resto, nada |
| `shadow-sm` | no es token nuestro | `shadow-raised` (`0 1px 8px`), que es el de cabecera y controles |
| `rounded-2xl` (16px) | no hay token de 16px | **D-7** |
| `hover:bg-sage-leaf` en CTA primario | `sage-leaf` da 2.77:1; texto marfil encima **no cumple AA** | mantener `bg-deep-moss` y bajar opacidad, como el primitivo `app-button` |
| `border-deep-moss/30` en CTA secundario | 30% de opacidad deja el borde por debajo de 3:1 (SC 1.4.11) | `border-deep-moss` entero, como manda el sistema |
| `text-[11px]`, `text-[12px]`, `text-[13px]` | fuera de la escala | `text-label-xs` (10px) o `text-label-sm` (12px) |
| Antecabezas a `tracking-[0.25em]` y `tracking-[0.2em]` | dos valores para lo mismo en secciones distintas: inconsistencia del generador, no intención | un solo token, **`tracking-eyebrow-wide`** (0.25em), en todas las antecabezas de sección |
| `font-light` en entradillas | no hay token de peso 300 para `body-lg` | **D-5** |
| Avatar de perfil en la cabecera | no hay sesión de usuario, y la imagen es un `lh3.googleusercontent.com` de relleno | no se implementa |

## Goals / Non-Goals

**Goals:**

- Que la portada presente las tres líneas de producto, que es lo que la tienda vende.
- Que todo lo que parece accionable lo sea, con ratón y con teclado.
- Que la portada esté traducida: hoy dos de sus cuatro secciones no tienen ni una clave.
- Que un fallo de datos o de imagen se vea como tal y no como un hueco.

**Non-Goals de diseño:**

- No se introduce librería de iconos para tres SVG.
- No se generaliza `ProductCard` para servir también de tarjeta de contenido: está atado a `Product` y a su servicio, y forzarlo mezclaría dos responsabilidades.
- No se añade caché de productos: es una decisión de datos y pertenece al change 4.

## Decisions

### D-1. `CategoryTabs` se borra, no se adapta

La sección «The Elements» no existe en `3:2905`. Con ella se van su modelo, su spec y las dos imágenes que solo ella usaba.

Y se va también el fallo de accesibilidad que la revisión del change 2 encontró: sus dos `<div [routerLink]>` son enfocables, no tienen rol de enlace y **Intro no hace nada** sobre ellos —con ratón sí navegan—, lo que incumple WCAG 2.1.1. La auditoría del repositorio confirma que **son los dos únicos casos** de ese patrón, así que borrar la sección lo cierra por completo. No hay que arreglar nada.

### D-2. Hace falta una tarjeta de contenido, y es un primitivo

«Nuestras Creaciones» son tres tarjetas con imagen, título, descripción y enlace; las de valores del manifiesto son icono, título y texto. Hoy no hay ningún primitivo para eso: `ProductCard` recibe un `Product` y habla con el servicio, `Callout` es un aviso de una sola variante sin título.

Se crea en `shared/components/ui/`, no en `features/home/`, porque las páginas de joyería, tote bags y colecciones (changes 5, 11 y 13) van a necesitar lo mismo. Hacerlo local a la portada garantizaría tres copias.

*Alternativa descartada:* estirar `ProductCard` con entradas opcionales. Acabaría con un componente que a veces habla con el catálogo y a veces no, que es la clase de ambigüedad que obliga a leer la implementación para saber qué hace.

### D-3. Los enlaces a páginas que no existen no se ponen

Igual que en el change 2: «Nuestras Creaciones» presenta las tres líneas, pero solo enlaza las que tienen página. Joyería, tote bags y talleres llegan con los changes 5, 13 y 12, y cada uno añade su enlace en una línea.

Es la alternativa a enlazar a un marcador «en preparación», que obliga a acordarse de retirarlo, o a dejar un enlace que no lleva a nada, que es peor para quien usa lector de pantalla.

### D-4. El fallo de carga de imagen se cubre aquí; la URL mal guardada, no

La imagen rota de la portada viene de una URL firmada guardada en `product_images.url`, a la que `products.service.ts:59` le recorta la query string. Eso deja una ruta `/sign/` sin firma: 403. Con el token puesto, caduca. **Las dos ramas rompen**, así que no es un dato puntual mal guardado sino el modelo de almacenamiento — y eso es el change 4.

Lo que sí entra aquí: `product-card` no tiene manejador de `(error)`, de modo que una imagen que falla deja un hueco en lugar del respaldo «Sin imagen» que el componente ya sabe pintar. Añadirlo es correcto con independencia de por qué falle la imagen.

### D-5. El estado de error deja de confundirse con el vacío

`ProductsService` devuelve `[]` ante error, así que hoy una caída de Supabase se ve como «Próximamente nuevas piezas». El spec pide distinguirlos. Se resuelve en el componente, sin tocar el servicio: el change 4 es quien debe decidir si el servicio propaga el error.

### D-6. Los textos del frame son provisionales

Los redactó la IA de Stitch, no Ester (anotado en el roadmap el 2026-11-25). Se implementan porque hace falta algo, van a los dos ficheros de idioma, y entran en la tabla de texto pendiente de revisión. Si alguno **contradice el negocio** —describe algo que la tienda no vende—, se corrige al implementarlo y se anota, en lugar de arrastrarlo por fidelidad.

### D-7. El radio de 16px entra como token propio, `rounded-card`

Las tarjetas editoriales del hero y del bento llevan 16px. Nuestra escala llega a 12px
(`rounded-chip`, y `--radius-xl` que vale lo mismo), así que falta un peldaño.

Se añade `--radius-card: 1rem` a `src/tailwind.css` en vez de aproximarlo con `rounded-lg`
(8px). Ocho y dieciséis se distinguen a simple vista en una tarjeta de 320px de alto, y es
justamente el tipo de redondeo a la baja que convierte un diseño en «parecido al diseño».

*Alternativa descartada:* `rounded-[16px]`. El valor arbitrario esquiva `lint:tokens` y
reaparecería en las páginas de joyería y tote bags, que usan las mismas tarjetas.

### D-8. El peso 300 de las entradillas se pone con `font-light`, sin token nuevo

El hero y la tarjeta de talleres piden `body-lg` en peso 300. No hace falta token: `font-light`
emite CSS de Tailwind, pasa `lint:tokens`, y el sistema ya admite que una clase `font-*`
explícita pise el peso del token tipográfico.

Un `--text-body-lg-light` sería un segundo nombre para el mismo tamaño distinguido solo por el
peso, y la escala tipográfica se duplicaría en cuanto apareciera la siguiente variante.

### D-9. `FeaturedProducts` se retira, y con el la consulta de destacados

`3:2905` **no tiene rejilla de producto destacado**: la portada presenta las tres lineas de
producto y el catalogo vive en `/stock` y en `/colecciones`, que la cabecera ya enlaza. La
seccion se borra entera —componente, plantilla, spec y su `.scss` de 0 bytes— y con ella
`ProductsService.getFeaturedProducts()`, que no tenia ningun otro consumidor, y el
`normalizeProduct()` privado, que solo ordenaba las imagenes de esa consulta.

Tres razones, por orden:

1. **Era la unica parte de la portada que hablaba con Supabase**, sin cache, en cada
   montaje. Retirarla deja la portada sin red: se prerenderiza entera y no hay nada que
   fallar al cargar.
2. **Las fotos que pintaba son las rotas.** Es la seccion donde se ve el recuadro vacio de
   la URL firmada caducada (D-4) y las fotos de relleno de picsum. Conservarla obligaba a
   arrastrar hasta D8 el peor sintoma visible de la portada.
3. **Era el unico componente de la portada sin `OnPush`** y el unico que confundia error con
   vacio (D-5). Las dos cosas se arreglan borrandolo, que es mas barato que mantenerlo.

*Alternativa descartada:* conservarla como franja de «ultimas piezas» con `OnPush` y estado
de error. Es una seccion que el frame no tiene, asi que la comparacion visual de la tarea 7.2
la marcaria como desviacion, y el enlace «ver todas las piezas» que justificaba la franja ya
esta en la cabecera.

**Lo que esto le hace a D-5 y al spec delta, dicho en voz alta:** la portada deja de tener
consulta de productos, de modo que los escenarios *Products cannot be loaded* y *Loading is
visible* del requisito «Missing data does not break the page» **se quedan sin sujeto en esta
pagina**. No se cumplen por casualidad: no aplican. El escenario *An image fails to load*
si sigue vivo, porque `product-card` lo usa `/stock` y la tarea 6.3 le pone el respaldo. Al
archivar el change hay que recortar ese requisito a lo que la portada hace de verdad, o
moverlo a `/stock`, que es donde `ProductsService` sigue devolviendo `[]` ante un error y
donde D-5 queda pendiente para el change 4.

## Risks / Trade-offs

- ~~**Implementar sin las medidas del frame**~~ → **resuelto**: las medidas están arriba, leídas del HTML de Stitch. Lo que queda de ese riesgo es copiar el diseño *literalmente*, con sus sombras pesadas y sus opacidades que incumplen contraste; la tabla de traducciones existe para eso.
- **Reescribir la portada entera deja fuera de servicio la página más visitada mientras dure** → la rama no se mezcla hasta que la puerta esté en verde, igual que los changes anteriores.
- **El primitivo de tarjeta de contenido se diseña con un solo consumidor a la vista** → se mantiene mínimo; si los changes 5 y 11 piden variantes, se amplía entonces y no antes.
- **Las fotos siguen siendo marcadores** (picsum y una URL rota) → la portada se verá con imágenes que no son del producto hasta que llegue D8. Es visible y conviene decirlo en la PR.

## Migration Plan

Sin datos ni API: solo presentación.

- **Verificación**: `npm run lint`, `npm run lint:tokens`, `npm run test:coverage`, `npm run build`, `npm run test:ssr`, y la suite de navegador para teclado y capturas.
- **Rollback**: revertir el merge. La portada vuelve al frame descartado.

## Open Questions

- El texto, que es relleno de IA y necesita que Ester lo lea antes de publicarse.
- D8, las fotos reales.
