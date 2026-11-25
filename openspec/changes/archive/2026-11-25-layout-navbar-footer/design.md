# Design

## Context

Motivación en `proposal.md` → *Why*. Estado actual verificado en el código:

- **Cabecera**: `navbar.html:2` es `fixed top-0 h-20` con `bg-navbar/80 backdrop-blur-md`, y `layout.html:2` compensa con `pt-20`. El valor 80px está duplicado en los dos ficheros como número de Tailwind, sin token.
- `navbar.ts` **no importa Transloco**; las etiquetas salen de `LINKS_NAVBAR` (`navbar.const.ts:4-8`) y el modelo `NavLink` (`nav.model.ts:1-4`) solo tiene `label` y `route`: no hay dónde poner una clave de traducción.
- La plantilla repite el mismo `@for` dos veces, escritorio y móvil (`navbar.html:11-22` y `77-92`), así que cada ruta aparece dos veces en el DOM con el menú abierto. `navbar.spec.ts:70-79` da por buena esa duplicación.
- **Pie**: `footer.ts:8` declara `standalone: true` y no declara `OnPush`; `footer.ts:13` calcula `year` en la construcción, como valor plano.
- **Idioma**: `app.config.ts:35` fija `defaultLang: 'en'`; `transloco.const.ts:9` lo repite para los tests. `LangDetectorService` detecta navegador (`:22-28`) o cabecera `accept-language` (`:35-40`) en un inicializador, y **no persiste nada**: cero usos de `localStorage` o cookies en `src/`.
- **Carrito**: `CartService.itemCount` (`cart.service.ts:14-16`) es un `computed` que nadie consume.
- Los 9 primitivos del change 1 están disponibles y todos son `OnPush`. No hay primitivo de icono ni dependencia de iconos.
- Cobertura actual de los tres ficheros: 100%, pero solo mide ~12 líneas de clase cada uno; el marcado no entra en el informe.

## Goals / Non-Goals

**Goals:**

- Que la cabecera y el pie se parezcan a los nodos `3:329` y `3:285` reutilizando los primitivos y los tokens del change 1.
- Que la navegación sea operable con teclado y comprensible con lector de pantalla, incluido el menú pequeño, que hoy no declara su estado.
- Que elegir idioma sea posible y que la elección sobreviva a una recarga.
- Que las páginas que faltan se puedan enganchar al menú **en una línea** desde su propio change.

**Non-Goals de diseño:**

- No se introduce un sistema de iconos ni se extrae un primitivo de icono: hay 4 SVG en juego y un primitivo con 4 usos es abstracción prematura. Si el change 5 añade más, se replantea.
- No se crea un componente de «enlace de navegación»: la diferencia entre el enlace de escritorio y el del menú pequeño es de clases, no de comportamiento.
- No se toca `CartService`.

## Decisions

### D-1. El menú sale de una constante con clave de traducción, no de texto escrito

`NavLink` gana un campo de clave (`labelKey`) y pierde `label`. Los textos salen de `public/i18n`, y la constante pasa a ser la **única lista** de secciones: la plantilla la recorre para escritorio y para móvil.

Esto es lo que hace que los changes 5, 12 y 13 puedan añadir su página con una línea en la constante más dos en los ficheros de idioma, sin tocar el marcado. Es el motivo de que este change vaya antes que ellos.

Las 4 claves `nav.*` actuales (`shop`, `about`, `contact`, `cart`) **se sustituyen**, no se amplían: `shop` y `about` no corresponden a ninguna sección del sitio y llevan ahí desde la maqueta.

### D-2. Un solo `@for`, dos presentaciones

Hoy la lista se repite en dos bloques. Se mantiene la duplicación de marcado **solo** si hace falta por las clases; la lista en sí se recorre desde la misma constante, de modo que añadir una sección nunca exija tocar dos sitios. El menú pequeño se renderiza dentro de `@if`, como ahora, para que sus enlaces no estén en el DOM cuando está plegado — eso evita que un lector de pantalla encuentre cada sección dos veces.

*Alternativa descartada:* un solo bloque con clases responsivas. Suena más limpio, pero obliga a que el panel plegado exista siempre en el DOM y a ocultarlo con CSS, que es justo el patrón que duplica la navegación para quien usa lector de pantalla.

### D-3. El contador del carrito usa `Badge`, no marcado nuevo

`CartService.itemCount` ya existe. El contador se dibuja con el primitivo `app-badge`, que es exactamente lo que es. El número **no** se anuncia solo como dígito suelto: la etiqueta accesible del botón del carrito incluye la cuenta, para que un lector no lea «2» sin contexto.

Con el carrito vacío no se renderiza nada: un «0» permanente es ruido visual y auditivo.

### D-4. El selector de idioma se añade aunque no esté en Figma

Decisión del usuario, en la cabecera junto a los iconos. El Figma es de antes de que el sitio fuera bilingüe, así que no hay nodo de referencia: se diseña con los tokens existentes, en la línea de los enlaces (12px, `tracking-eyebrow`), con el idioma activo destacado.

Dos controles `ES`/`EN` con `aria-pressed`, no un desplegable: con dos opciones, un desplegable son dos interacciones en lugar de una. Es el mismo patrón de `Chip` interactivo, así que se reutiliza el primitivo.

### D-5. La preferencia se guarda en `localStorage`, con precedencia explícita

Orden: **preferencia guardada → navegador o `accept-language` → `es`**.

`localStorage` y no cookie: la cookie permitiría al servidor renderizar ya en el idioma elegido y evitar el parpadeo de la primera pintura, pero obliga a tocar `server.ts`, a decidir sobre consentimiento y a propagar el valor por la petición. Para un sitio de dos idiomas donde la detección acierta la mayoría de las veces, el coste no compensa. Queda escrito aquí por si el parpadeo molesta: migrar a cookie es un change propio.

**Corrección tras la revisión**: lo anterior describe un servidor que atiende peticiones, y este sitio **prerenderiza todas las rutas** (`app.routes.server.ts`, `RenderMode.Prerender` sobre `**`). No hay petición, luego no hay `accept-language`: `fromRequest()` solo se ejercita en su propio spec y **todo el HTML servido está en español**. La precedencia efectiva hoy es *guardado → navegador, ya en cliente → `es`*.

El riesgo real es por tanto más amplio que el que este documento aceptaba: **cualquier visitante con el navegador en inglés** recibe HTML en español y ve los textos cambiar al hidratar, no solo quien haya elegido un idioma distinto al suyo. La rama de `accept-language` se conserva porque deja de ser código muerto en cuanto alguna ruta pase a `RenderMode.Server`, que es lo que haría falta para servir el idioma correcto desde el principio.

Todo acceso a `localStorage` va tras `isPlatformBrowser` y dentro de `try/catch`: en modo privado o con el almacenamiento bloqueado, leer puede lanzar. Si falla, se cae a la detección, que es el comportamiento de hoy.

### D-6. `defaultLang` pasa a `es` en los dos sitios

`app.config.ts:35` y `transloco.const.ts:9`. Cambiar solo el primero dejaría los tests arrancando en inglés mientras la aplicación arranca en español, y los specs del pie (`footer.spec.ts:53-59`) afirman textos en inglés **porque ese es hoy el idioma por defecto de los tests**: hay que reescribirlos, no se arreglan solos.

### D-7. El fondo de la cabecera: gana el token, no el nodo

Figma pide `rgba(255,255,255,.9)` con `backdrop-blur-12` y sombra `0 1px 8px rgba(44,53,40,.04)`. El sistema tiene `--color-navbar` (`#f8faf0`, ivory) y `docs/DESIGN.md` describe la cabecera como ivory al 80% con desenfoque.

Se mantiene el token, por la regla D-3 del change 1: **la forma la manda Figma, el color lo manda `docs/DESIGN.md`**. El fondo de la cabecera es color. Blanco puro sobre una página ivory crearía una banda perceptiblemente más fría que el resto del sitio, que es justo lo que la paleta evita.

Sí se adopta de Figma el desenfoque de 12 y la sombra. Y aquí aparece un token que falta: `0 1px 8px rgba(44,53,40,.04)` **no es** `shadow-ambient` (`0 12px 32px`). Es la tercera vez que aparece una sombra sutil de este tipo —ya salió en el botón del change 1, donde se omitió—. Se crea `--shadow-raised` con el valor del nodo, en lugar de omitirla otra vez o de estirar `shadow-ambient` a un uso para el que no está pensada.

### D-8. La altura de la cabecera pasa a token

Hoy `h-20` en `navbar.html:4` y `pt-20` en `layout.html:2` son el mismo número escrito dos veces: si uno cambia, el contenido queda tapado por la cabecera o aparece un hueco. Se declara `--spacing-header` (80px, el valor del nodo `3:329`) y los dos sitios lo usan.

### D-9. Los `title` de ruta se resuelven con las claves de navegación

`app.routes.ts` no tiene ningún `title`. Como el menú ya tendrá una clave por sección, el título usa la misma clave mediante un resolver, en lugar de duplicar los textos. Un sitio bilingüe con títulos fijos en un idioma sería una regresión respecto a lo que este change arregla.

### D-10. El botón de cuenta del nodo no se implementa

El nodo `3:329` lleva, a la derecha, un botón de cuenta (`3:353`) además del carrito. No se
implementa: no hay área de cuenta, ni ruta, ni autenticación, así que sería un control que no
lleva a ninguna parte — la misma regla que deja fuera a Joyería, Tote Bags y Talleres.

Se escribe aquí porque la revisión lo señaló como omisión silenciosa, y con razón: el bloque
derecho del nodo era *cuenta + carrito* y lo implementado es *idioma + carrito*. Sustituir un
control por otro sin dejar rastro es distinto de omitir uno.

## Risks / Trade-offs

- **`layout.spec.ts` usa los componentes reales sin stubs** (`:20-21`, `By.directive`), así que cualquier cambio de la API de la cabecera lo rompe. → Es deseable: avisa de verdad. Se actualiza en el mismo change.
- **Quitar el enlace a `/personaliza` es visible para quien lo usara.** → Hoy ese enlace **redirige a la portada**, así que lo que se pierde es un enlace roto. Vuelve con el change 8.
- **Cambiar `defaultLang` altera lo que ve un visitante nuevo con el navegador en inglés**: antes inglés por defecto, ahora su navegador sigue mandando, así que en la práctica solo cambia para quien tenga un idioma que no sea ni `es` ni `en`. → Es la decisión D2 del usuario.
- **El parpadeo de idioma en la primera carga tras elegir** (D-5). → Documentado y acotado; migrar a cookie es un change propio.
- **El pie en inglés no existe como texto original.** → Las claves se crean en los dos ficheros y las que no tengan original se marcan para la clienta. No se inventa texto de marca.

## Migration Plan

Sin datos ni API. Se despliega con el build.

- **Verificación**: `npm run lint`, `npm run lint:tokens`, `npm run test:coverage`, `npm run build` y `npm run test:ssr`; más comprobación manual de que cambiar de idioma sobrevive a una recarga y de que el contador del carrito sigue al carrito.
- **Rollback**: revertir el merge. La única huella fuera del código es la clave de `localStorage`, que al desaparecer el lector queda ignorada.

## Open Questions

- Ninguna que bloquee. Pendiente de la clienta, sin frenar la implementación: el texto en inglés del manifiesto del pie y de los títulos de columna.
