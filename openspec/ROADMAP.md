# Roadmap — Rediseño Sublime con OpenSpec

Fuente de diseño: Figma `kAEGwQ9NFWaPwyGqI0s8MT` (una sola página, `0:1`, frames de escritorio de 1280px, **sin versión móvil**).
Sistema de diseño: `docs/DESIGN.md`. Convenciones: `CLAUDE.md`.

## Cómo trabajar (para Claude Code)

1. **Un change de OpenSpec por fila del roadmap**, en el orden de abajo. Nunca un change gigante para toda la web.
2. Flujo de cada change: `/opsx:explore` (solo si hay dudas) → `/opsx:propose` → revisión del usuario → `/opsx:apply` (`developer`) → `qa` → `design-qa` (si hay UI) → `reviewer` → PR del usuario → `/opsx:archive`.
3. Antes de proponer un change, **leer su frame en Figma** (`get_design_context` + `get_screenshot`) y el código actual de la feature.
4. Subagentes:
   - `Explore`: para mapear el código o buscar usos antes de proponer (solo lectura).
   - `developer`: implementa las tareas de un change.
   - `qa`: verifica de forma independiente (lint, cobertura por fichero, build, SSR) y escribe los tests que falten.
   - `design-qa`: solo lectura; compara con Figma y `docs/DESIGN.md` y revisa accesibilidad y UX.
   - `data`: solo para changes que tocan Supabase (4, 7, 12); propone SQL y revisa RLS, no aplica nada.
   - `reviewer`: revisión final contra `tasks.md` y `CLAUDE.md` antes de dar la PR por lista.
   - Subagentes de propósito general con `isolation: worktree`: para changes **independientes entre sí** (ver columna "Paralelo"). Los cambios que tocan los mismos ficheros (`app.routes.ts`, `public/i18n/*.json`, `src/tailwind.css`) se hacen en serie.
5. Reglas de oro: ramas desde `develop`; PR a `develop` (nunca `main`); el push y la PR los hace el usuario; no actualizar dependencias; no aplicar cambios de Supabase sin confirmación (se propone el SQL en `design.md`).
6. Cada change termina con `npm run test:coverage`, `npm run lint` y `npm run build` en verde, y con textos en es/en por Transloco.
7. **Si un change depende de una decisión pendiente (tabla de abajo), preguntar al usuario antes de proponerlo.** No inventar contenido.

## Orden de los changes

| #   | Change (nombre)          | Qué incluye                                                                                                                           | Frames Figma                         | Paralelo     |
| --- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------------ |
| ~~1~~ | ~~`ui-primitives-sublime`~~ | **HECHO 2026-11-22**, archivado como `2026-11-22-ui-primitives-sublime`. Spec publicado en `openspec/specs/ui-primitives/` (10 requisitos). Pendiente: comparación visual en navegador (tarea 7.3) | todos (referencia) | no |
| ~~1b~~ | ~~`ssr-allowed-hosts`~~ | **HECHO 2026-11-22**, archivado. Spec en `openspec/specs/ssr-server/`. Pendiente de despliegue: `NG_ALLOWED_HOSTS` con el dominio real en Vercel, **sin ella producción devuelve 400** | — | no |
| ~~2~~ | ~~`layout-navbar-footer`~~ | **HECHO 2026-11-25**, archivado. Spec en `openspec/specs/site-navigation/` (7 requisitos). Incluye el selector de idioma ES/EN, `defaultLang: es` con preferencia persistida y `title` por ruta | `3:329`, `3:285` | no |
| ~~3~~ | ~~`home-redesign`~~ | **HECHO 2026-12-01**, archivado como `2026-12-01-home-redesign` (PR #45). Spec en `openspec/specs/home-page/` | `3:2` (WEB Home); `3:2905` descartado (D1) | sí (con 5-8) |
| 4   | `catalog-data-model`     | Revisar tablas `products`, `stock_items`, `product_images` frente al catálogo del diseño. Solo propuesta SQL                          | `3:750`, `3:3361`                    | no           |
| ~~5~~ | ~~`jewelry-page`~~     | **HECHO 2026-12-02**, archivado. Página `/joyeria` con filtro por categoría, tarjetas con insignia de la base y «Pedir por WhatsApp». Pantalla de Stitch «Joyería - Sublime Craft Art» (`250aad3d…`); `/joyeria` solo en el pie (D10). Spec en `openspec/specs/jewelry-page/` | `3:3361` (Stitch confirmada; `3:750` es del change 7) | sí           |
| ~~6~~ | ~~`stock-page-update`~~ | **HECHO 2026-12-02**, archivado. `/stock` reescrita: estados cargando/listo/vacío/error, todo el texto por Transloco, `ProductCard` con el marco de `/joyeria` y banda de encargo a `/personaliza`. Pantalla de Stitch «Stock Disponible - Sublime Craft Art» (`769f50ea…`). Spec en `openspec/specs/stock-page/` | `3:2550` (Stitch; Figma sin comparar) | sí           |
| ~~7~~ | ~~`cart-whatsapp-checkout`~~ | **HECHO 2026-12-03**, archivado como `2026-12-03-cart-whatsapp-checkout`. Specs en `openspec/specs/cart-page/` y requisitos en `cart-drawer`, `product-card`, `jewelry-page`, `care-page` y `tote-bags-page`. Sin descuentos (D4) ni pago web (D7). Pendiente: prueba manual con WhatsApp real (tarea 4.5, tres líneas) | `3:2139`, `3:750` | no |
| ~~8~~ | ~~`customize-piece`~~ | **HECHO 2026-12-01**, archivado como `2026-12-01-customize-piece` (PR #49). Spec en `openspec/specs/customize-page/`. Pendiente: prueba manual con WhatsApp real (tarea 5.4, 600 caracteres) | `3:1651`, `3:2749`, `4:2` (D1, D2) | sí |
| 9 | `care-times-update` | **Implementada, aprobada y pendiente de fusión (PR del usuario).** Rama `feat/care-times-update`, archivado como `2026-12-01-care-times-update`. Plazos y tarifa sin verificar: **no se publica sin que Ester los lea** (tarea 6.1 abierta) | `3:356` | sí |
| ~~10~~ | ~~`contact-update`~~ | **HECHO 2026-12-01**, archivado como `2026-12-01-contact-update` (PR #46). Specs en `openspec/specs/contact-page/` y requisito nuevo en `ui-primitives`. Pendiente: prueba manual con WhatsApp real (tarea 4.4, 500 caracteres) | `3:1536` | sí |
| 11  | `collections-update`     | **Implementada, verificada, archivada como `2026-12-05-collections-update` y pendiente de fusión (PR del usuario).** Rama `feat/collections-update`. Spec en `openspec/specs/collections-page/`. `/colecciones` pinta las colecciones activas con piezas, en capítulos alternos que despliegan sus piezas con «Añadir a la cesta». Ver «Change 11: pendientes» | `3:3251` (Stitch «Colecciones - Sublime Craft Art (Updated)», `1556ec74…`; Figma sin leer) | sí |
| ~~12~~ | ~~`workshops-page`~~ | **HECHO**, archivado como `2026-12-03-workshops-page` (PR #53). Página `/talleres` | `3:1741` | sí |
| 13 | `tote-bags-page` | **Implementada, aprobada y pendiente de fusión (PR del usuario).** Rama `feat/tote-bags-page`, archivado como `2026-12-01-tote-bags-page`. Catálogo de marcador (D6 abierta) | `3:1335` | sí |
| 14 | `policy-returns-page` | **Implementada, verificada, archivada como `2026-12-04-policy-returns-page` y fusionada: está en `main` desde el 2026-12-05.** Spec en `openspec/specs/returns-policy-page/`. Rama `feat/policy-returns-page`. Página `/envios-y-devoluciones`, frase de devoluciones reescrita en `/cuidados` y `/carrito` y enlace en el pie. **Los seis datos del vendedor siguen en «Pendiente de rellenar» (`null`) y así se publican** (ver «Change 14: pendientes»). Privacidad, términos y aviso legal quedan fuera | `3:2139`, `3:356` (Figma sin leer) | sí |
| ~~15~~ | ~~`mobile-responsive-pass`~~ | **HECHO 2026-12-05**, verificado y archivado. Rama `feat/mobile-responsive-pass`. Barra de escritorio desde 1280 y menú móvil por debajo, márgenes de 16 px por debajo de 768, zonas pulsables de 44 px y maquetas rotas o apretadas arregladas (mosaico de la portada, formulario de talleres, garantías y destacados de cuidados, `/personaliza`, fotos en tableta, tote bags y titulares móviles). Sin rejilla literal de 4 columnas ni frames móviles: se juzga contra `docs/DESIGN.md`. Pendiente: comprobación manual en móvil real (ver «Change 15: pendientes») | —                                    | no           |
| ~~16~~ | ~~`seo-a11y-polish`~~ | **HECHO 2026-12-06.** Rama `feat/seo-a11y-polish`. Paquete inicial 533.770 → 445.545 B tras las secciones 1-3 (palanca A, fuentes de Tailwind acotadas: -23,2 kB; B, Vercel Analytics tras la hidratación: -1,4 kB; C, panel del carrito con CSS y sin `@angular/animations`: -63,6 kB). Título de care «Cuidados y tiempos \| Sublime», `/carrito` con `noindex`, `/talleres` en el sitemap, `twitter:*` y `og:image:alt`, pie con `aria-current`, `aria-controls` condicional y foco al cerrar el menú, `ScrollRevealDirective` borrada | — | no |
| ~~17~~ | ~~`angular-22-migration`~~ | **HECHO 2026-12-07.** Rama `feat/angular-22-migration`. Angular 22.3.2 (build y ssr 22.3.0), TypeScript 6.0.3, `engines.node` declarado, retirados `app-modal`, `@angular/animations`, `@angular/cdk`, `DEFAULT_LIMIT`, dos PNG y `APP_INITIALIZER`; guardia `e2e/toolchain.spec.ts`. 1340 unitarios (99,61 %), 374 e2e, hidratación 8/8, paquete inicial 452,39 kB. `npm audit`: 11 paquetes, igual que antes (solo de Karma y desarrollo); `--omit=dev` da 0. | — | no |
| ~~18~~ | ~~`legal-pages`~~ | **HECHO 2026-12-09.** Rama `feat/legal-pages`. Aviso legal, política de privacidad y términos (`/aviso-legal`, `/politica-de-privacidad`, `/terminos-y-condiciones`), `app-legal-page`, `app-seller-details`, `LEGAL_DATA`, fila legal en el pie y enlace a la política en `/contacto`, `/personaliza` y `/talleres`; guardia `e2e/legal-facts.spec.ts`. Spec en `openspec/specs/legal-pages/`. 1393 unitarios (99,62 %), 442 e2e, hidratación 8/8, 14 rutas SSR, paquete inicial 453,88 kB. **Texto escrito por una máquina, sin revisión legal; los datos del titular siguen en «Pendiente de rellenar».** | — (sin frames; patrón de `/envios-y-devoluciones`) | no |
| 19 | `discounts-and-notices` | **Implementada, verificada, archivada como `2026-12-22-discounts-and-notices` y pendiente de fusión (PR del usuario).** Rama `feat/discounts-and-notices`. Specs `promotions`, `cart-page` y `legal-pages`. **Publicar antes del 27 de enero de 2027** (D16-D18) | Stitch: «Home con Pop-up Descuento», «Banners de Descuento», «Recursos & Avisos de Tienda» | no |
| 20 | `customize-redesign` | **Implementada, verificada, archivada como `2026-12-22-customize-redesign` y pendiente de fusión (PR del usuario).** Rama `feat/customize-redesign`. Spec `customize-page`. Sin plazos ni propiedades del metal sin confirmar | Stitch: «WEB Personaliza tu Pieza» | no |
| 21 | `real-photos` | **Implementada, verificada, archivada como `2026-12-22-real-photos` y pendiente de fusión (PR del usuario).** Rama `feat/real-photos`. Fotos del taller en la portada y en la tarjeta de Tote Bags de `/talleres`; dos mockups en `/tote-bags` | Drive «SUBLIME» | no |
| 22 | `remove-collections` | **Implementada, verificada, archivada como `2026-12-22-remove-collections` y pendiente de fusión (PR del usuario).** Rama `feat/remove-collections`. Retirada `/colecciones`; redirige a `/joyeria` | — | no |

## Últimas modificaciones (2026-12-22): changes 19-21

Fuente de diseño de estos changes: proyecto de Stitch `9596607609026117933` (no Figma). Entran también las tres pantallas sin prefijo WEB. «Banners» y «Recursos & Avisos» son un catálogo de formatos: de ellas salen los avisos, **no se publican como páginas**.

Comparadas con el diseño anterior: cambia Personaliza y son nuevos los descuentos y avisos. Joyería trae las mismas 24 piezas, precios y textos: **sin change**. Cesta: mismo texto, sin campo de cupón (hay que añadirlo). Home, Tote Bags, Cuidados, Talleres y Contacto: sin cambios vistos en una revisión visual del texto.

## Mapa de frames de Figma

| Frame (id) | Nombre                                                   |
| ---------- | -------------------------------------------------------- |
| `3:2`      | WEB Home (Edición Original + En el Taller)               |
| `3:356`    | WEB Cuidados y Tiempos                                   |
| `3:750`    | WEB Joyería (Carrito Interactivo)                        |
| `3:1335`   | WEB Tote Bags                                            |
| `3:1536`   | WEB Contacto                                             |
| `3:1651`   | WEB Personalización (Redesign)                           |
| `3:1741`   | WEB Talleres                                             |
| `3:2139`   | WEB Carrito de Compra Interactivo                        |
| `3:2550`   | Stock Disponible                                         |
| `3:2749`   | Personaliza tu Pieza (Updated) — en inglés               |
| `3:2905`   | Home (Nueva Propuesta)                                   |
| `3:3251`   | Colecciones (Updated)                                    |
| `3:3361`   | Joyería                                                  |
| `4:2`      | Html → Body (formulario de personalización con WhatsApp) |

## Decisiones pendientes (preguntar al usuario)

| Id  | Decisión                                                                                                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| ~~D1~~ | **CORREGIDA 2026-11-30.** La portada es la pantalla de Stitch `09d998926bb6412db558fd5451572a06`, «**WEB** Home - Sublime Craft Art (Edición Original + En el Taller)». El criterio es el prefijo **WEB** en el título. La resolución anterior nombraba el nodo de Figma `3:2905` y, sin cuota de Figma, se tradujo **por suposición** a la pantalla «Nueva Propuesta», que no lo era: siete secciones, no cinco, y con «The Botanical Elements» y «Latest Release», que se habían dado por inexistentes |
| ~~D2~~ | **RESUELTA 2026-11-22.** El sitio es **bilingüe es/en**. Queda por decidir el idioma por defecto: hoy Transloco arranca en `en` mientras el Figma está casi todo en español. Se propone en el change 2 `layout-navbar-footer`, que es donde vive el selector de idioma |
| ~~D3~~ | **RESUELTA 2026-11-22.** Comprobado en Figma (nodos `3:15`, `3:71`, `3:1549`, `3:2941`): no hay ni un título serif, todo el archivo usa **Nunito Sans** variable, y el archivo no publica variables. Decisión: **tipografía y forma las manda Figma; el color lo manda `docs/DESIGN.md`** (paleta MD3 intacta). `--font-serif` se elimina. Se aplica en el change 1 `ui-primitives-sublime` |
| D4  | Reglas de descuentos del carrito (qué tipos, cuándo aplican) y si el precio con descuento se calcula en cliente o en Supabase. **DECIDIDO 2026-12-03 (change 7):** sin descuentos en la primera versión. **REVISADA 2026-12-22 (change 19):** cupones en cliente, ver D16-D18 |
| D5  | Talleres: precios, fechas, aforo y qué hace el formulario (¿email con Resend, WhatsApp o ambos?)                                                 |
| D6  | Tote bags: catálogo, precios y fotos. **Decidido parcialmente el 2026-12-01 (change 13):** el catálogo es de marcador, una constante `TOTE_BAGS` con 11 entradas marcadas `TODO(D6)`; nombres genéricos (no se copian los del frame, que podían ser marcas ajenas), precios del frame (9,95 a 15,95 €) solo como marcador, material «algodón» sin calificar y recuadro «Foto próxima»; la tarjeta no hace nada al pulsarla. Se enlaza ya desde la navbar y desde la portada. **D6 sigue abierta** hasta tener catálogo, fotos y precios reales (y migrar la constante a `products` con el change 4) |
| D7  | Pagos: el diseño ofrece Bizum, Revolut y transferencia tras hablar con la clienta. ¿Se elimina Stripe del proyecto?. **DECIDIDO 2026-12-03 (change 7):** sin pago en la web; Bizum, Revolut y transferencia tras hablar por WhatsApp; se retira Stripe del código |
| D8  | Logo y fotos reales: pendientes. Hasta entonces, usar marcadores de posición con `NgOptimizedImage`                                              |
| ~~D9~~ | **RESUELTA 2026-12-05 (change 15).** Móvil auditado y corregido a partir de `docs/DESIGN.md` (no hay frames móviles). Queda la comprobación manual en dispositivo real |
| ~~D10~~ | **ACEPTADA 2026-12-02 (change 5).** `/joyeria` vive **solo en el pie** hasta el change 15 (la cabecera ya tiene siete enlaces y con ocho el logo se parte), y la portada la enlaza desde sus tarjetas de categoría. Pantalla de Stitch confirmada por el usuario: «Joyería - Sublime Craft Art» (`250aad3d…`); la «Carrito Interactivo» (`a43f8925…`, Figma `3:750`) es del change 7 **RESUELTA 2026-12-05 (change 15):** `/joyeria` y `/talleres` entran en el menú móvil (por debajo de 1280) y siguen en el pie; la barra de escritorio queda con 7 enlaces |
| D11 | **ACEPTADA 2026-12-02 (change 5); Ester puede reabrirla.** Filtros de `/joyeria`: «Todos» + pendientes, colgantes, pulseras, earcuff y chokers. Anillos, llaveros y «Tocados y diademas» (que no existe como categoría) **no se muestran** hasta que Ester decida |
| D12 | **ACEPTADA 2026-12-02 (change 5); Ester puede reabrirla.** La pantalla dice «Entrega inmediata», «listas para enviar en 24 horas» y «Listo para envío» en las 23 tarjetas: **no se implementan** hasta que Ester los confirme. La tarjeta pinta solo `product.badge` de la base |
| D13 | **ACEPTADA 2026-12-02 (change 6).** `/stock` reutiliza `ProductCard`, reescrita con el marco de la tarjeta de Stitch y de `/joyeria` (foto 4:5 con `app-card-media`, insignia de la base, `<h3>`, precio en el idioma activo, sin acción). Se **retiran** `isNew`, `showAddBag`, `addToBag` y `stockStatus`, que nadie usa y llevan texto fijo en español; el carrito (change 7) volverá a pedir una acción con su diseño. Alternativa descartada: `StockCard` propia (una quinta copia). |
| D14 | **ACEPTADA 2026-12-02 (change 6).** El botón de la banda final de `/stock` va a `/personaliza` (la pantalla dice «Start Custom Order»), no a `/contacto`. Si se prefiere `/contacto`, cambia un `routerLink` y una clave de texto. |
| D15 | **ACEPTADA 2026-12-02 (change 6); Ester puede reabrirla.** D12 se aplica también a `/stock`: sin «Entrega inmediata», «listo para enviar en 24 horas», «Listo para envío» ni «envío inmediato»; la descripción SEO de `/stock` («…sin esperar a su elaboración») se reescribe sin plazo. |
| D16 | **Cupón de cumpleaños.** Decidido 2026-12-22: `CUMPLESUBLIME` (7 %) vale solo el día 27 de enero. **Confirmado 2026-12-22:** pop-up y barra solo ese día, con hora de España, y se repite cada año; no se suma a `BIENVENIDA` (un cupón por pedido). La fecha se evalúa en el navegador, no en el prerender |
| D17 | **`BIENVENIDA` (10 %, primera compra).** Sin cuentas de usuario la web no puede comprobar la primera compra: propuesta, el código va en el mensaje de WhatsApp y Ester lo valida |
| D18 | **Viernes de Taller.** Decidido 2026-12-22: hay taller todos los viernes. Confirmado 2026-12-22: cada pedido del viernes lleva un marcapáginas prensado. No publicar «18 unidades restantes» ni urgencia que no sea real |
| D19 | **Fotos del taller. Resuelta el 2026-12-22:** el usuario confirma que las asistentes han dado permiso para salir en la web |
| D20 | **Mockups de tote bags:** entregados en `public/images/tote/` a 1280×1280 (se publican reducidos). La bolsa dice «HO-HO-HOGWARTS», marca de un tercero; **el 2026-12-22 el usuario decide publicarla**, avisado del riesgo. La carpeta STOCK del Drive no tiene archivos visibles |

## Hallazgos abiertos fuera de alcance

**2026-12-03:** SQL 1, 1b, 2, 3 y 4 (`20261203100000_revoke_remaining_privileges.sql`) de `catalog-data-model` aplicados en producción; asesor de seguridad de Supabase sin avisos. Queda la foto principal de «Pendientes Botanical Drops», guardada como URL firmada de Storage: `getPrimaryImage` le quitaba el `?token` y la imagen fallaba. **Corregido en la web por el change 11** (`/object/sign/` pasa a `/object/public/`; comprobado el 2026-12-05 contra el servidor construido: 200 `image/png`). El dato sigue guardado con token: ver «Change 11: pendientes».

Detectados durante el change 1 y **no** arreglados, para que no se pierdan:

| Hallazgo | Dónde va |
| --- | --- |
| ~~`npm run serve:ssr:Sublime` rechaza la cabecera `host` y cae a renderizado en cliente~~ | **RESUELTO** por el change `ssr-allowed-hosts` (fila 1-bis). Desbloquea la tarea 7.2 del change 1 y las comprobaciones SSR de los siguientes |
| Los 3 campos de formulario son casi el mismo componente triplicado: ~120 líneas de plantilla y ~400 de test duplicadas. Falta un componente base | Change de refactor propio; se paga en cada change de página |
| 6 usos de `tracking-widest` nativo en `features/**` donde el sistema tiene `--tracking-eyebrow` con el mismo valor | Change de cada página |
| Títulos en `text-on-surface` donde D-3 decidió `deep-moss` | Changes 2-14 |
| `footer.ts:8` declara `standalone: true`; `footer.ts` sin `OnPush` | Change 2 |
| `max-w-[1200px]` arbitrario en `contact.html` (`stock.html` saldada en el change 6) donde existe `max-w-content`; `bg-white`, `drop-shadow-sm` y espaciado numérico en `features/**` | Change de cada página |
| El chip accionable no tiene hover: en táctil no se distingue de una etiqueta estática | Change que lo adopte (3 o 5) |
| ~~Copias de la tarjeta de producto y de las clases del CTA-ancla~~ **Resuelto**: foto compartida en `app-card-media` (#59) y directiva `a[appButton]` (2026-12-03, `refactor/button-anchor`) | — |
| ~~El chip `app-chip` mide 24 px de alto: cumple SC 2.5.8 pero no los 44 px recomendados en táctil~~ **Resuelto (change 15)**: los chips accionables tienen zona de 44 px sin cambiar el dibujo | — |
| ~~`contact.html:55-75` tiene un aviso a mano que debería ser `app-callout`~~ **Resuelto**: `contact.html` ya usa `app-callout` (comprobado en el change 7) | — |
| Áreas táctiles por debajo de 44px: botón `sm` (28px) y fila de opción de radio (~20px). **Fuera del change 15**: no tienen consumidores táctiles | Quien los adopte |
| `/contacto` mezcla idiomas: H1 «Let's connect» sobre formulario en español | Decisión D2 |

## Decidido el 2026-11-25: qué autoridad tiene el texto del Figma

Hablado con Ester. **Sublime vende joyas de resina.** La temática botánica actual se queda como
estética, pero el negocio es la venta de joyería, no un estudio botánico.

Y el dato que más cambia cómo se trabaja de aquí en adelante: **el texto del Figma lo generó la
IA de Stitch, no Ester**. Puede ser impreciso y en algunos sitios lo es. Consecuencia práctica
para los changes 3 a 16:

- Del Figma se implementa la **estructura**: maquetación, tipografía, color, espaciado, jerarquía.
- El **texto** es relleno, no voz de marca. Se copia porque hace falta algo, pero no se defiende
  como si fuera decisión de la clienta, y toda cadena nueva o copiada del Figma entra en la tabla
  de «texto pendiente de revisión» de abajo.
- Si un texto del Figma **contradice el negocio** —describe algo que la tienda no vende, o nombra
  mal lo que hace— se corrige al implementarlo y se anota. No se arrastra por fidelidad.

Ya corregido así: el subtítulo de la cabecera pasó de «Estudio botánico» a «Joyería artesanal en
resina» / «Handmade resin jewellery» en el change 2.

**No hace falta un `brand-language-sweep`**: la palabra «botánico» describe bien las piezas del
diseño (flores prensadas en resina) y la estética se mantiene. Lo que sí queda pendiente es que
alguien lea el texto, y eso es la tabla siguiente.

## Texto de marca escrito por máquina (revisión cerrada el 2026-12-03)

> **Cerrado 2026-12-03 por decisión del usuario:** no ha habido respuesta de Ester y el texto se
> da por bueno tal como está publicado. La tabla queda como registro de su origen. El cierre **no
> confirma ningún hecho**: las filas marcadas como «afirmaciones sin verificar» (en particular
> `hero.stats.*`: «100% Flores reales», «01/01 Piezas irrepetibles», «Madrid / Taller propio»)
> siguen sin comprobar y se publican por decisión expresa. Las omisiones de D12 y D15 (plazos,
> entrega inmediata, listo para envío) **se mantienen**.

Estas cadenas **no las escribió una persona**. Funcionan, están traducidas y pasan las puertas,
pero son voz de marca y deberían leerse antes de publicarse:

| Clave | Quién |
| --- | --- |
| `nav.studioTagline` (es y en) | Redactada en el change 2 |
| `footer.manifesto` (en) | Traducción del español del nodo `3:292` |
| `footer.connection.intro` (en) | Traducción del nodo `3:316` |
| `footer.studio`, `footer.sections.*` (en) | Traducciones del change 2 |
| `workshop.*` (es y en) | «En el taller» (grupo 5). Descripción del proceso **sin lugar, fechas, plazas ni participantes**: el frame hablaba de «talleres en Madrid», una afirmación de servicio que nadie ha confirmado. Los CTA («Escríbenos», «Ver las piezas disponibles») van a `/contacto` y `/stock` porque el frame iba a `talleres` (change 12, no existe) e Instagram. **El enlace a Instagram no se implementó**: la cuenta `@sublimecraftart` la escribió la IA del frame. Los cuatro marcos de la galería son marcadores hasta D8 |
| `guarantees.*` (es y en) | Banda de garantías (grupo 5). Estructura del frame con **texto que no promete nada concreto**: el frame decía «Punto de encuentro en Madrid centro y envíos certificados», «Packaging 100% consciente… cero plásticos» y «Trato directo», promesas de servicio y de producto sin verificar. Aquí: «Entrega», «Embalaje», «Trato directo» con una frase genérica cada uno. Si Ester confirma alguna promesa, se añade. **2026-12-01:** nueva `guarantees.title` («Nuestro compromiso» / «Our commitment»), un `<h2>` solo para lectores de pantalla para que los tres `<h3>` cuelguen de un encabezado de su sección |
| `hero.eyebrow`, `hero.title_before`, `hero.title_emphasis`, `hero.title_after`, `hero.intro`, `hero.cta_collections`, `hero.cta_story` (es y en) | Texto del hero WEB (grupo 2), **no registrado antes**. `hero.intro` está escrito **en primera persona** («Soy una artesana autodidacta que encontró la paz en el ritmo fluido del trabajo con resina») y afirma una biografía que nadie ha confirmado ni dicho en esos términos: es la fila que más urge que lea Ester. **2026-12-01:** `hero.cta_story` pasa de «Nuestra historia» / «Our story» a **«Escríbenos» / «Write to us»**: enlaza a `/contacto` y la etiqueta anterior prometía una página de historia que no existe |
| `hero.stats.flowers.*`, `hero.stats.unique.*`, `hero.stats.studio.*` (es y en) | **Afirmaciones sin verificar**, escritas por Stitch: «100% Flores reales», «01/01 Piezas irrepetibles», «Madrid / Taller propio». Nadie ha confirmado que todas las piezas lleven flores reales, que ninguna se repita ni donde esta el taller. Implementadas en el change 3 porque la estructura de tres cifras es la del frame; **ninguna debe publicarse sin que Ester las confirme**. Si una es falsa, se cambia la cadena, no la maqueta |
| ~~`hero.tote_image_alt` (es y en)~~ | Texto alternativo redactado en el change 3 para la foto de relleno de la tarjeta de tote (decision D8). **La clave real es `hero.workshop_image_alt`** y su tarjeta desaparecio al rehacer el hero contra el frame WEB y **la clave se ha retirado en el grupo 3**: `rc-relax.png` es ahora la foto de «El oficio como calma» y su texto alternativo vive en `craft.image_alt`, verificado mirando el fichero (lavanda seca, alicates, pincel, dos piezas con pan de oro y un bote abierto). La galeria de «En el taller» (grupo 5) escribira los suyos |
| `hero.subtitle` (es y en) | Subtitulo nuevo del hero WEB. El frame dice «Belleza eterea preservada con calma botanica», que **repite el titular** palabra por palabra; se reescribe como «Flores reales preservadas en resina, con calma botanica», que ademas dice lo que la tienda vende. Sigue siendo **una afirmacion sin verificar** sobre el producto |
| `hero.plate_label`, `hero.plate_text` (es y en) | Ficha superpuesta a la foto del hero. Redaccion propia, consistente con las cifras: «Pieza unica» / «Hecha a mano en el taller, de una en una». Mismas afirmaciones sin verificar que las cifras |
| `hero.image_alt` (es y en) | **Corregida al rehacer el hero**: decia «Joyeria artesanal de resina de Sublime», que no describe nada. La foto es un colgante redondo con una margarita seca y borde dorado sobre lino al sol, y eso es lo que dice ahora. Cambiara cuando lleguen las fotos reales (D8) |
| ~~«Pieza Única No. 41» en la ficha del hero~~ | **No implementada, a proposito.** Ese numero afirma un inventario concreto —que existen al menos 41 piezas numeradas y que esta es la 41— que nadie ha verificado y que caducaria sola. La ficha queda sin numero, y un test prohibe que vuelva |
| `quote_band.quote` (es y en) | Banda de cita del change 3 (seccion 2 del frame WEB). **Redaccion propia**, voz de la tienda: el frame firma la frase como de **Virginia Woolf** y no hay nada que lo respalde, asi que no se implementa ninguna atribucion a una persona real (D-10) y un test lo impide. Si Ester quiere una frase suya, la escribe y sustituye esta |
| `craft.eyebrow`, `craft.title`, `craft.quote`, `craft.body`, `craft.link` (es y en) | Seccion «El oficio como calma» del change 3 (seccion 6 del frame WEB, «Craft as Relaxation»). Estructura del frame, **redaccion propia**: la cita no se firma (misma regla que D-10) y el enlace del frame iba a una pagina de proceso que no existe, asi que lleva a `/colecciones` (D-3). «Ninguna sale igual que otra» es la misma afirmacion sin verificar que las cifras del hero |
| `craft.image_alt` (es y en) | Texto alternativo de `rc-relax.png` en la seccion 6, heredado del que se redacto para la tarjeta de taller del hero. **Comprobado abriendo el fichero**: lavanda seca, alicates y pincel de mango de madera, dos piezas de resina con pan de oro y un bote abierto. Cambiara cuando lleguen las fotos reales (D8) |
| `craft.steps.flower.*`, `craft.steps.resin.*` (es y en) | Los dos pasos del proceso del change 3. **Describen el proceso sin los datos que el frame inventaba**: no se implementa que las flores se recojan «en los alrededores», ni que el prensado dure «3 semanas», ni que la resina «no amarillee». Lo que queda —secado prensado hasta perder la humedad, curado a su ritmo, lijado y pulido a mano— sigue siendo **una afirmacion sobre el producto que nadie ha verificado** |
| ~~`creations.*` (es y en)~~ | **Retiradas en el grupo 4 del change 3.** «Nuestras Creaciones» se construyo contra la pantalla «Nueva Propuesta»; la portada WEB no tiene esa seccion, asi que el bento y sus claves se borran (tarea 4.3). **Corregido (2026-11-30)**: esta fila decía que las tote bags y los talleres desaparecían de la portada; era falso. La tarjeta 2 de «The Botanical Elements» es «Tote bags ilustradas» (`elements.cards.totes.*`) y los talleres los presentan el CTA del hero y «En el taller» (`workshop.*`) |
| `elements.eyebrow`, `elements.title`, `elements.filters.*` (es y en) | Cabecera y pildoras de «The Botanical Elements» (seccion 3 del frame WEB), grupo 4. Estructura del frame, **redaccion propia**: el texto de Stitch hablaba de «elementos botanicos» como si fueran la linea de negocio, y lo botanico es la estetica —lo que la tienda vende son joyas de resina—. Las cinco categorias vienen de la version anterior de la seccion y **nadie ha confirmado que sean las del catalogo** |
| `elements.cards.earrings.*`, `elements.cards.totes.*` (es y en) | Las dos tarjetas del mosaico. La de pendientes **describe lo que su foto enseña de verdad** —comprobado abriendo el fichero: pendientes rectangulares con flores naranjas y helecho dorado— y no nombra ninguna colección. La de **tote bags no tiene foto ni enlace** hasta D8 y el change 13; su texto («Bolsas de algodón ilustradas a mano») ya estaba revisado en el bento anterior pero sigue sin confirmar por Ester. Una primera versión sustituyó esta tarjeta por «Anillos»: era una sustitución, no una pérdida inevitable |
| `elements.filters.*` (es y en) | Cinco píldoras estáticas: Pendientes, Colgantes, Pulseras, Anillos y Tote bags. **«Llaveros» se retiró**: no está en el frame y nadie ha confirmado que la tienda los venda. Pendientes, colgantes y pulseras vienen del frame y tampoco están confirmados |
| `jewelry.*`, `seo.jewelry.*`, `footer.links.jewelry` (es y en) | Página `/joyeria` (change 5). Todo el texto es de marcador y lo escribió una máquina: **sin plazos de envío ni «entrega inmediata»**, que el frame afirmaba y nadie ha confirmado. Revisar con Ester: el lead («escríbenos por WhatsApp para pedirla»), el saludo y las etiquetas del mensaje de pedido (`jewelry.draft.*`), la banda final («una pieza a tu medida») y los nombres en inglés de las categorías |
| `stock.*`, `product.image_missing`, `product.image_alt`, `seo.stock.description` (es y en) | Página `/stock` (change 6). Texto de marcador escrito por una máquina: **sin plazos, «entrega inmediata» ni «listo para envío»** (D12/D15). Revisar con Ester: título «Stock disponible», el lead («pulidas y preparadas con mimo»), los mensajes de vacío y error, la banda («hacemos encargos a medida con tu idea y tu paleta»), el respaldo «Foto próxima» y «disponibles ahora» en la descripción SEO |
| `latest.title`, `latest.link`, `latest.loading`, `latest.empty`, `latest.error`, `latest.image_missing` (es y en) | «Latest Release» (seccion 4 del frame WEB), grupo 4. Son cadenas de estado, no voz de marca, salvo el titulo. **Lo que no se implementa**: los precios (48,00 €, 42,00 €, 54,00 €) y los nombres de pieza del frame, que son relleno —salen del catalogo—, y las tres muestras de acabado, que son hex en linea de acabados que la base de datos no guarda |
| ~~Colecciones «Harry Potter» y «The Matcha Club»~~ | **No implementadas, a proposito.** El frame las nombra como colecciones de la tienda: nadie lo ha confirmado y «Harry Potter» es ademas **propiedad intelectual de un tercero**, que no se puede usar como nombre de coleccion sin licencia. Las tarjetas describen la linea de producto, que es lo verificable |
| ~~«Plazas limitadas a 8 personas» y talleres a domicilio en Madrid~~ | **No implementadas, a proposito.** Afirmaciones concretas sobre un servicio que nadie ha confirmado que exista con esas condiciones. La banda de talleres describe la sesion sin numeros ni lugar |
| ~~Cita firmada «Notas desde mi banco de trabajo»~~ | **No implementada, a proposito.** El frame pone entre comillas y firma como suyas unas palabras que escribio la IA de Stitch. En su lugar, la cita de «El oficio como calma» (`craft.quote`) dice algo parecido como voz de la tienda, sin comillas y sin firma: una cita atribuida que ella no ha dicho es peor que un relleno cualquiera. Si Ester quiere una cita suya, la escribe y se marca como cita entonces |
| `nav.customize`, `footer.links.customize`, `seo.customize.title`, `seo.customize.description`, `customize.*` (es y en; 29 claves en total) | Change 8, `/personaliza`. Título, entradilla, pasos, categorías, marcadores y errores del área de texto, `legalNotice`, botón, avisos de envío (`sent.*`, `newTab`), borrador de WhatsApp (`draft.*`) y `image_alt`. **Sin «48 horas» ni «eco»**: el frame afirmaba un curado de 48 h y etiquetas «Eco-Conscious» que no se pueden respaldar; las etiquetas son «Hecho a mano» y «Pieza única». **«Accesorios» (`customize.categories.accessories`) está pendiente de que Ester confirme que existe**. **`customize.dataNote`** («Se abre WhatsApp con tu mensaje y esta web no guarda tus datos») **pendiente de revisión legal** hasta el change 14 (no hay página de privacidad). `customize.image_alt` se redactó mirando `rc-hero-background.png` y cambiará con la foto real (D8) |
| `care.*` (es y en), change 9 | `/cuidados`, rama `feat/care-times-update`. Incluye `care.hero.lead_times` («Plazos orientativos: empiezan a contar cuando hablamos y confirmas el pago»), **frase redactada por el developer, no por el frame**, igual que las de entrega en mano («A convenir»), `shipping.mainland.text` y los consejos de cuidado. **Sin verificar y publicados como hechos**: plazos de fabricación 3-5 / 2-4 / 2-3 días laborables y 7 de tope, envío de 24-72 h, tarifa 3,99 € gratis desde 45 € (números en `consts/`, no en las cadenas), curado de 48 h en `lines.resin.detail`, «acero inoxidable» y la existencia de la línea de alambre. **La fila de devoluciones** (`care.shipping.returns.*`: las piezas personalizadas no admiten devolución salvo desperfecto en el transporte) **queda para Ester y para el change 14**: puede leerse como recorte de derechos. Se quitaron «biodegradable», «orgánico», «hipoalergénicas», el número de seguimiento, la zona del sureste de Madrid y la primera persona del frame |
| `nav.totes`, `footer.links.totes`, `seo.toteBags.*`, `totes.*`, `elements.cards.totes.link` (es y en), change 13 | `/tote-bags`, rama `feat/tote-bags-page`. `totes.intro` **sustituye** al párrafo del frame, que prometía «algodón 100% natural», DTF «de máxima resolución» y colores lavables que nadie ha confirmado; `totes.catalogue.title` «Nuestras tote bags» sustituye a «Stock Disponible»; `totes.badges.best_seller` («Más vendida») y `.special` vienen del frame **sin dato que los respalde**, y `.dtf` sustituye a «DTF Premium». `totes.image_missing` («Foto próxima»), `totes.image_alt` y el enlace de la tarjeta de portada son escritos. Los nombres, descripciones y precios de las 11 bolsas viven en la constante `TOTE_BAGS` (`TODO(D6)`) y **no son claves de i18n** |

### Texto del change 7 pendiente de revisión

La revisión anterior se cerró antes de este change: estas cadenas son nuevas y **nadie las ha leído**.

| Clave | Quién |
| --- | --- |
| `cart.*`, `cartPage.*`, `seo.cart.*` (es y en); `care.shipping.hand.towns_before`, change 7 | `/carrito`, panel lateral y botón «Añadir a la cesta», rama `feat/cart-whatsapp-checkout`. **Pendiente de revisión: lo escribió una máquina** (estructura de la pantalla de Stitch, redacción propia o de Stitch recortada). Revisar con Ester: antecabeza «Taller artesanal», título y entradilla (`cartPage.eyebrow/title/lead`), estados vacío y de carga, avisos de envío gratis y de revisión de precios, los tres pasos (`cartPage.process.*`: «Empezamos a prepararlo cuando el pago está confirmado»), «Bizum / Revolut / Transferencia bancaria» (D7), «En esta web no se cobra nada», el mensaje de WhatsApp (`cartPage.draft.*`), los avisos de límite (`cart.add.*`, `cart.line.*`: máximo 10 por pieza desde la web) y los textos del panel; de la ronda de corrección: el aviso de pieza que pasa a encargo (`cartPage.review.madeToOrder`), vaciar y deshacer, «Comprobando precios…», «Ver la cesta» (`cart.add.view`), la carga y el fallo del panel (`cart.panel.*`) y el cambio de «Carrito» a «Cesta» en `nav.cart.*`. La entrega en mano **gratuita** en los cuatro municipios la confirmó el usuario el 2026-12-03 y ahora la dice también Cuidados. La regla de devoluciones es la misma cadena que publica Cuidados (change 14). **No implementado a propósito**: referencia de pedido, plazos, 14 días, PDF, modal de políticas, nota firmada «Ester», insignias inventadas, «listo para enviar», el indicador de pasos superior y la sección «Garantías de una producción consciente» (embalaje ecológico y fecha exacta de finalización sin confirmar) |

Si Ester pide cambios más adelante, son cambios de texto: se cambia la cadena, no la maqueta.

### Change 11: pendientes

- **Para Ester:** ¿son reales las colecciones «Ethereal Petals» y «Oceanic Depths» y sus descripciones? Pueden ser datos de siembra; se ocultan con `is_active=false`.
- **Para Ester:** la descripción de «Ethereal Petals» en la base dice que cada pieza alberga una única flor, y la colección incluye un anillo («Anillo Geometric Clarity») y un llavero («Llavero Petal Garden»). Por decisión del usuario (2026-12-05) la web no la traduce: publica una frase neutra («Una colección inspirada en la belleza efímera de la primavera.» / «A collection inspired by the fleeting beauty of spring.»). Falta que Ester lo confirme. El texto de la base no se ha cambiado y se vería si se quitara la clave.
- **Fuera de alcance, para otro change:** el pie sigue diciendo «metales nobles y textiles naturales» y «Piezas únicas», el mismo tipo de afirmación sin confirmar que se retiró de `/colecciones`.
- **SQL propuesto, sin aplicar:** `supabase/migrations/20261204100000_fix_signed_image_url.sql` cambia la URL firmada guardada por la pública y retira el token. La web no depende de él; lo aplica el usuario si quiere.
- **Descripciones:** `collections.items.<slug>.description` **tapa la descripción de la base**: editarla en Supabase no cambia las dos colecciones con clave. Una colección nueva sale con el texto de la base (hoy en inglés, también en la web en español) hasta añadir su clave en es y en.
- **Fotos:** salvo «Pendientes Botanical Drops», las piezas de estas dos colecciones usan imágenes de relleno de picsum (visto el 2026-12-05), incluida la que hace de foto de los dos capítulos (D8).

| Clave (pendiente de revisión) | Quién |
| --- | --- |
| `collections.title_section.*` (es y en), change 11 | Antecabeza «Series de 2026», título y entradilla; a la entradilla se le quitó «de alta calidad» |
| `collections.items.ethereal-petals.description`, `collections.items.oceanic-depths.description` (es y en) | En `oceanic-depths` el español es una traducción de máquina de la descripción de la base y el inglés la reproduce. `ethereal-petals` es una frase neutra que difiere a propósito de la base. Ver las preguntas para Ester |
| `collections.chapter.*`, `collections.photo.*`, `collections.states.*` (es y en) | Número de capítulo, botón de despliegue, texto alternativo, respaldo «Foto próxima» y mensajes de carga, vacío y error, escritos por una máquina |
| `seo.collections.*` (es y en) | «…joyas de Sublime, hechas a mano en resina», revisada en el change 11 |

### Change 14: pendientes

- **Seis datos en «Pendiente de rellenar»**: nombre o razón social, NIF, dirección, correo para devoluciones, quién paga el envío de vuelta y plazo de aviso de daños. Se rellenan en un único fichero, `src/app/features/returns/consts/seller.const.ts`. **Corregido 2026-12-05:** esta nota decía que `main` no debía recibir el change hasta rellenarlos; **ya está en `main` (fusionado el 2026-12-05) con los datos del vendedor aún en `null`**. La página está enlazada desde el pie, `/cuidados` y `/carrito`, e informar de quién vende es obligatorio: rellenarlos es urgente.
- **Texto legal escrito por una máquina** a partir de la normativa de consumo española; **sin revisión legal**. Conviene que lo lea una gestoría.
- **Fuera de este change, para uno aparte**: `customize.dataNote`, política de privacidad, términos y aviso legal (y cookies, por Vercel Analytics).

| Clave (pendiente de revisión) | Quién |
| --- | --- |
| `returns.*`, `seo.returns.*`, `footer.links.returns`, `care.shipping.returns.*` (es y en), change 14 | `/envios-y-devoluciones`, la fila de devoluciones de `/cuidados` y `/carrito` y el pie. Redacción de máquina, incluidas las frases sobre desistimiento, devolución a la dirección de «Quién vende», plazo de aviso de daños y garantía legal |
| `seo.imageAlt` (es y en) y `seo.care.title` («Cuidados y tiempos \| Sublime» / «Care & times \| Sublime»), change 16 | `seo.imageAlt` es el texto alternativo de la imagen social (`og:image:alt`), redactado mirando la foto, **sin revisar**. El título de care iguala el nombre de la sección; lo escribió una máquina |

### Change 16: pendientes

Arreglados después de la verificación (2026-12-06): ~~NG02952 en `/personaliza`~~ (la foto pasa a `fill`; `e2e/image-ratio.spec.ts` vigila NG02952 y NG02955 con `build:dev`), ~~panel del carrito sin deslizar~~ y ~~foco al pulsar la capa del menú~~ (encontrados por `qa`), ~~e2e de entrada del panel débil~~ (muestreador rAF en `e2e/motion-and-touch.spec.ts`), ~~fondo del panel sin fundido~~, ~~pie sin señal visual de la página actual~~ (subrayado, como la cabecera), ~~clase `text-deep-moss` muerta en la cabecera~~ y ~~regex frágil de `e2e/sitemap.spec.ts`~~ (ahora lee el árbol de TypeScript).

Siguen abiertos:

- `starting:translate-x-full` y `@starting-style` del panel del carrito y su fondo requieren Chromium 117+, Safari 17.5+ o Firefox 129+: en navegadores más viejos aparecen de golpe, sin deslizar ni fundirse, pero funcionan.
- Comprobar el panel del carrito y el foco del menú en iOS Safari y en un móvil real.
- El foco al pulsar fuera del menú se ha probado con clic real de ratón y toque emulado de Chrome, no con la secuencia nativa de iOS.
- El enlace activo del pie y de la cabecera se distingue solo por el subrayado: `text-deep-moss` pierde contra `text-on-surface-variant` por orden en la hoja de estilos. Si se quiere color, hace falta una variante propia (p. ej. `@custom-variant` sobre `aria-current`).
- El hover del pie difiere del de la cabecera.
- `e2e/sitemap.spec.ts` solo entiende rutas escritas como literales; un `loadChildren` o un `data` en una variable no se leen (el test falla con error si `routes` no tiene la forma esperada).
- Controles bajo 44 px que ya eran así: botones ES/EN del menú móvil, chip «Todos» de `/joyeria` y un enlace «Stock».

### Change 15: pendientes

Hallazgos menores aceptados en la verificación (2026-12-05), sin arreglar:

- Al pulsar Atrás con el foco en el menú, o al cerrarlo pulsando la capa, el foco queda en `body`.
- A 320 px la marca va en dos líneas y «Piezas irrepetibles» (cifras del hero, es) invade su columna sin recortarse; el botón «Ver las piezas disponibles» va en dos líneas sin centrar.
- A 1536 px la cabecera en español queda más justa (19 px) que a 1280 (37 px) por `2xl:gap-gutter`.
- El pie es alto por debajo de 1280 (cajas de 44 px más separación).
- De 768 a 1279 la cabecera y el pie dejan 32 px y algunas páginas 24, 40 o 48.
- La capa del menú también queda detrás de la cabecera translúcida, que se ve algo más gris que el panel.
- De 640 a 767 la tarjeta de tote bags del mosaico deja mucho hueco sobre el texto; se arregla con su foto.
- `footer.html` conserva un comentario que dice que Joyería y Talleres no están en la cabecera.
- El escenario «The navigation links to it» de `workshops-page` pide enlace en cabecera: desde 1280 la barra no lo tiene.
- ~~Paquete inicial 532,89 kB frente a 500 kB~~ **Resuelto en el change 16** (445.545 B). Aviso NG02952 en la foto de `/personaliza`: **resuelto en el change 16**.

- **Comprobación manual en un móvil real y en iOS Safari (usuario).** Todo se ha medido con Chrome de escritorio emulando anchos. Mirar sobre todo el desplazamiento del menú en apaisado: durante la sección 1, en pasadas completas de las pruebas, un giro de rueda en la zona baja del menú a 667×375 se perdió de forma intermitente; `qa` demostró que es un **artefacto de la emulación de ventana de Chrome sin ventana**: se reproduce en un `div` fijo con desplazamiento de una página estática tras `setViewportSize`, y nunca si el tamaño se fija al crear el contexto, como hace ahora la prueba.
- Los recortes con `overflow-clip` del mosaico de la portada piden Safari 16 o posterior: comprobarlo en el mismo repaso.
- La tarjeta de tote bags del mosaico de la portada sigue sin foto (D8): de 768 a 1023 queda bastante más baja que la de pendientes.

## Seguimiento abierto tras el change 2

Hallazgos reales que no se arreglaron en su change, con su destino. No son deuda difusa: cada uno
tiene fichero y causa.

| Hallazgo | Dónde | Destino |
| --- | --- | --- |
| **Error de hidratación `NG0500` en `/contacto`**, en el `<textarea>` del mensaje. Las otras 4 rutas limpias. Reproducido en los dos idiomas, así que no lo causa el cambio de idioma | Primitivo `app-text-area` del change 1 | Change propio |
| **La tarjeta bento del home se enfoca pero Enter no hace nada**: es un `<div [routerLink]>`, que `RouterLink` hace enfocable sin darle rol de enlace. Con ratón sí navega. Incumple WCAG 2.1.1 | `category-tabs.html:32` | Change 3 |
| **Fotos de producto de relleno y una rota**: picsum devuelve montañas y un reloj; una URL firmada de Supabase caducada sale como recuadro vacío | Portada | Decisión D8 y change 4 |
| ~~`TranslatedTitleStrategy` sin `takeUntilDestroyed`~~ | ~~`core/services/title/`~~ | **Ya no aplica**: la estrategia se retiró al rebasar el change 2 sobre `develop`, que ya traía `SeoService` haciendo lo mismo y más |
| **Los otros 8 primitivos siguen con `[class]="classes()"`**. Ninguno es sintomático hoy: su cadena depende de entradas estáticas. La regla de cuándo usar `[attr.class]` está en `.claude/rules/design-system.md` | `shared/components/ui/**` | Vigilar; unificar si aparece un segundo caso |
| ~~**El pie no marca la sección activa**~~ **Resuelto (change 16)**; el hover sigue difiriendo entre pie y cabecera (`text-on-surface` vs `text-deep-moss`) | `footer.html`, `navbar.html` | Ver «Change 16: pendientes» |
| ~~**El menú pequeño no se cierra con Esc ni al pulsar fuera**, y `menuOpen` se queda en `true` al pasar a escritorio~~ **Resuelto (change 15)** | `navbar.ts`, `navbar.html` | — |
| ~~**`aria-controls` apunta a un id que no existe** con el panel plegado~~ **Resuelto (change 16)**: solo existe con el menú desplegado | `navbar.html` | — |
| ~~**Jerarquía de encabezados rota en las páginas**~~ **Resuelta**: `/cuidados`, `/contacto` y `/colecciones` ya tienen un `<h1>`. El pie aporta dos `<h2>` a todas | Páginas | — |
| ~~**Claves de i18n muertas preexistentes**~~ **Resueltas**: `hero.headline`, `products.*`, `about.*` y `cart.close` ya estaban borradas y `footer.tagline` se borró en el change 16 | `public/i18n/*.json` | — |
| **El contador del carrito es una píldora, no un círculo**, con una cifra | `navbar.html` | Decisión de diseño |
| ~~**`app-content-card` no tiene hueco de medio con padding**~~ (retirado, D-11) | `shared/components/ui/content-card/` | `[cardMedia]` se proyecta **fuera** del cuerpo, a sangre, que es lo correcto para la foto del bento pero deja pegada al borde una caja de icono. El manifiesto lo sorteó metiendo el icono por el hueco por defecto con `order-first`. Si los grupos 4/5 o los changes 5/11/13 repiten el patrón, el primitivo necesita el hueco |
| **El hook de pre-commit no se ejecuta** | `.husky/`, `package.json` | `husky` no está en `devDependencies` ni en `node_modules`, y `prepare` lo tapa con `|| true`. Sin `core.hooksPath`, los ficheros de `.husky/` son inertes: **la puerta que CLAUDE.md da por automática nunca corrió**. Apañado en local con `git config core.hooksPath .husky` —los hooks son shell plano y no necesitan husky—, pero `develop` tiene el mismo agujero para cualquiera que clone |
| ~~**Vercel Analytics ensucia la consola fuera de Vercel**~~ **Resuelto (change 16)**: se carga tras la hidratación | `src/main.ts` | `inject()` pide `/_vercel/insights/script.js`; fuera de Vercel el servidor responde con el HTML de la aplicación y el navegador lo parsea como JS: `SyntaxError: Unexpected token '<'` **en todas las rutas**. Comprobado: sin analytics pasan los 5 casos de consola, con él fallan los 5 |
| **Un test mide fuera del documento 1 de cada 4 pasadas** | `features/home/**/*.spec.ts` | En la suite completa, un caso que mide estilos computados leía los valores que Chrome da a un elemento desanclado, con las clases intactas. Rodeado moviéndolo a un iframe aislado; la causa sigue sin encontrarse y afecta a todos los casos que miden sobre el documento vivo |
| ~~**`app-button` no sabe ser un enlace**~~ **Resuelto 2026-12-03** | `shared/components/ui/button/` | Directiva `a[appButton]` con las clases en `button.const.ts` |
| ~~**`badge.scss` sigue vacío** con su `styleUrl`~~ **Resuelto (change 16)** | `ui/badge/` | — |

## Seguimiento acumulado (2026-12-01)

Lo que dejaron los changes 3, 8, 9, 10 y 13 y no se arregló en ellos.

- ~~**Change 15 (móvil).** Cabecera desbordada entre 768 y 1279 px, CTA de `/personaliza` en dos líneas, fotos apretadas o demasiado altas a 768 px y dos nombres para `/cuidados`.~~ **Resuelto en el change 15.** A 320 px la etiqueta del CTA de `/personaliza` sigue ocupando dos líneas (no cabe).
- ~~**Change 16 (pulido).**~~ **Resuelto en el change 16** (paquete inicial en 445.545 B; Tailwind ya solo lee `src/` y `public/`). Antes: el bundle inicial ya superaba el presupuesto de 500 kB en `develop` (509,46 kB) y crece (+1,6 kB tote bags, +7,3 kB cuidados, solo CSS). El escáner de Tailwind lee `openspec/**/*.md` y emite unas 198 clases muertas, incluidos colores prohibidos. `testing/measure.ts` se compila con el programa de la app.
- ~~**Change 16 (SEO).**~~ **Resuelto en el change 16** (`noindex` por `data.noindex`; `/talleres` en el sitemap). Antes: `/carrito` se prerenderizaba con título propio pero **sin `noindex`**: `data.seo` de `SeoService` solo admite una clave de texto (D-10 de `cart-whatsapp-checkout`). No está en `sitemap.xml`.
- ~~**Change 15/16.**~~ **Resuelto en el change 16**: el panel usa CSS y `@angular/animations` se retiró. Antes: `shared/animations/slide-drawer.animation.ts` era el único uso de `@angular/animations`; pasar el panel a CSS permitiría retirar `provideAnimations()` del paquete inicial. El paquete inicial queda en 525,06 kB (526,13 en `develop`) porque el panel se difiere.
- **Pedidos (posterior).** El change 7 no guarda pedidos ni reserva stock; los pedidos de varias piezas (hallazgos D1/D2 de `catalog-data-model`) siguen pendientes. Prueba manual abierta: pedido real por WhatsApp con tres líneas (tarea 4.5).
- ~~**Políticas legales (posterior al change 14).**~~ **Hecho en el change 18** (privacidad, términos y aviso legal; la frase `customize.dataNote` no cambia y ahora lleva un enlace a la política). Antes: La fila de devoluciones de `/cuidados` se reescribió en el change 14, sin revisión legal; la frase de datos (`customize.dataNote`) de `/personaliza`, la privacidad, los términos y el aviso legal van en un change aparte.
- ~~**Decisión del usuario pendiente.** Si el pie debe llevar un enlace a «Tote bags».~~ **Resuelta 2026-12-02:** el pie enlaza «Tote bags» (`footer.links.totes`, commit `ee65ab2` de `feat/tote-bags-page`).
- **Contenido de `/cuidados`.** El icono de la plancha se reconoce poco (se lee como media cúpula) y «24-72 h» no dice «laborables».
- **Pruebas manuales abiertas.** `contact-update` 4.4 (WhatsApp, 500 caracteres con acentos y salto de línea) y `customize-piece` 5.4 (600 caracteres).
- **Consola en local.** `SyntaxError: Unexpected token '<'`, que parece el script de Vercel Analytics sin Vercel (ver «Seguimiento abierto tras el change 2»); por confirmar.
- **Portada.** Usa una tarjeta de tote lisa, sin foto (la de `/tote-bags` es otra tarjeta; extraer una compartida con `FeaturedProducts` y `/joyeria` está pendiente).
- **Supabase (no aplicado).** Los privilegios de escritura de `anon` y `authenticated` y los `INSERT` con `WITH CHECK (true)` en `orders` y `custom_orders` están **propuestos** en `catalog-data-model/design.md` (rama `feat/catalog-data-model`); no se ha aplicado nada.

## Definición de terminado (cada change)

- Todas las tareas de `tasks.md` marcadas con prueba.
- `npm run test:coverage` (80% por fichero), `npm run lint`, `npm run build` en verde.
- Textos en es y en; sin colores hex ni valores arbitrarios.
- Revisión del agente `reviewer` sin hallazgos bloqueantes.
- Change archivado con `/opsx:archive`.

### Change 17: pendientes

- **Vitest.** Las 11 vulnerabilidades de `npm audit` (1 crítica `cross-spawn`, 3 altas `engine.io`, `socket.io-adapter`, `ws`) son de la cadena de Karma, solo de desarrollo. Karma 6.4.4 mantiene `glob` 7 y `rimraf` 3. Quitarlas de verdad exige pasar el runner a Vitest (`@angular/build:unit-test`): change aparte. Producción: `npm audit --omit=dev` da 0.
- **Node en Vercel.** El proyecto usa `24.x` y Angular 22 pide `^24.15.0`. Comprobar en la vista previa de la PR que el build resuelve un parche válido.
- **Hidratación incremental.** `ng update` dejó `withNoIncrementalHydration()` en `app.config.ts` para conservar el comportamiento previo. Hoy no tiene efecto observable (el único `@defer` no usa `hydrate`). Retirarlo si se adopta `@defer (hydrate ...)`.
- **Paquete inicial.** Subió de 444,44 a 452,39 kB tras pasar a Angular 22; no se aisló la causa. Holgura: 47 kB.

### Change 18: pendientes

- **Datos del titular sin rellenar (urgente).** `SELLER_DATA` (razón social, NIF, dirección: `src/app/features/returns/consts/seller.const.ts`) y `LEGAL_DATA` (correo para ejercer derechos y plazo de conservación de las conversaciones: `src/app/features/legal/consts/legal.const.ts`) siguen en `null`. La política de privacidad muestra seis «Pendiente de rellenar», el aviso legal y los términos tres cada uno. Rellenar un dato es editar un fichero y su spec.
- **Revisión legal.** Los tres textos son de máquina. Conviene que una gestoría lea, sobre todo: `legalNotice.content.p1` (titularidad de fotos, textos y marca), `terms.payment.p2` (empezar a preparar el pedido cuando el pago está confirmado), `terms.delivery.p1`, `privacy.rights.*` y `privacy.rights.complaint`.
- **Preguntas abiertas para el titular.** ¿Qué recoge Vercel Web Analytics y está activado en el panel? ¿Hay datos reales en las tablas `orders` y `custom_orders` de Supabase (aceptan inserts anónimos, ningún código las usa y sus columnas no están en el repo)? ¿Quién guarda las conversaciones de WhatsApp y cuánto tiempo? Ley aplicable y jurisdicción, venta fuera de España y textos sobre menores (talleres): no están en ningún texto.
- **Google Fonts.** Cada carga hace una petición a Google (`src/index.html`). La política lo describe tal cual. Autoalojar las fuentes quitaría esa transferencia: change aparte.
- **Banner de cookies.** No hay. Solo hay dos claves de `localStorage` (`sublime.lang`, `sublime.cart.v1`) y la analítica de Vercel; qué exige la normativa para esa analítica no se puede afirmar desde el repo.
- **Mejoras propuestas, sin hacer.** Un aviso arriba de la política con tu correo mientras haya datos pendientes (o no publicarla así); fecha en inglés británico (`en-GB`); `<code>` en las claves de `localStorage`; una clase de enlace compartida en vez de tres casi iguales; enlaces internos entre las tres páginas; unificar el `font-extrabold` del h1 (800, heredado de `/envios-y-devoluciones` y `/cuidados`) con el 700 de DESIGN.md; refactor de `/envios-y-devoluciones` para usar `app-seller-details`.

| Clave (pendiente de revisión) | Quién |
| --- | --- |
| `legalNotice.*`, `privacy.*`, `terms.*`, `seo.{legalNotice,privacy,terms}.*`, `legal.*`, `footer.links.{legalNotice,privacy,terms}`, `footer.sections.legal`, `legalNotice.others.*Link` (es y en), change 18 | Las tres páginas legales y su pie. Redacción de máquina a partir de lo que el código hace y de lo que el sitio ya dice; sin revisión legal ni de una persona nativa en inglés |
