# Design

## Context

Ver `proposal.md`. Estado a 2026-12-07 sobre `develop` (`37ad8a8`), según la exploración del código:

- **Datos personales.** Ningún formulario guarda ni envía datos a un servicio propio: contacto, talleres, personaliza, carrito y joyería terminan en `window.open('https://wa.me/34690071950?text=…')` o en un enlace `<a>` a esa URL. No hay `insert`, Resend ni correo saliente (`src/server.ts` solo sirve estáticos y SSR). Solo hay `mailto:` que abre el cliente de correo.
- **Navegador.** Dos claves de `localStorage`: `sublime.lang` (`es` o `en`; `lang-detector.service.ts`) y `sublime.cart.v1` (cesta y modalidad de entrega; `cart.service.ts`). Sin `document.cookie`, `sessionStorage` ni `indexedDB`. Sin banner ni gestor de consentimiento.
- **Terceros.** Google Fonts (`src/index.html:9-11`), Vercel (alojamiento y `@vercel/analytics`, cargado tras hidratar en `analytics.service.ts`), Supabase (lecturas del catálogo y imágenes de Storage), y WhatsApp e Instagram solo al hacer clic.
- **Lo que el código no demuestra.** Si hay filas o datos personales en las tablas `orders` y `custom_orders` de Supabase (tienen política `INSERT` para `anon`, pero nada las usa y sus columnas no están en el repo). Qué recoge exactamente Vercel Web Analytics. Quién conserva las conversaciones de WhatsApp y cuánto tiempo.
- **Datos del titular.** `SELLER_DATA` (`src/app/features/returns/consts/seller.const.ts`) tiene sus seis campos en `null`. Ya publicado: correo `hola@sublimecraftart.es`, teléfono `+34 690 07 19 50`, dominio `www.sublimecraftart.es`, marca «Sublime Craft Art» (`src/environments/`).
- **Patrón visual.** `/envios-y-devoluciones` (`src/app/features/returns/`): contenedor `max-w-content`, `max-w-3xl space-y-md`, secciones `rounded-lg bg-surface-container-low p-md` con `h2 text-h3 text-deep-moss`, bloque «Quién vende» en `<dl>` con `data-pending`. No hay componente de documento largo en `src/app/shared`.
- **Figma y Stitch.** No hay frames de páginas legales. Se reutiliza el patrón de returns.

## Goals / Non-Goals

**Goals:** tres páginas legales fieles al comportamiento real del sitio, bilingües, accesibles y prerrenderizadas; un único origen para los datos del titular; una guardia que avise cuando el código cambie lo que la política describe.

**Non-Goals:** ver `proposal.md`. En especial: no se inventa ningún dato ni cláusula, no hay banner de cookies, no se autoalojan fuentes, no se refactoriza returns y no se toca Supabase.

## Decisions

**D1 — Tres rutas, nombres en español.** `/aviso-legal`, `/politica-de-privacidad`, `/terminos-y-condiciones`, igual que `/envios-y-devoluciones`. Mismas rutas en es y en (el idioma cambia el contenido, no la URL), como el resto del sitio. Claves SEO: `legalNotice`, `privacy`, `terms`. Todas indexables y en el sitemap. Alternativa descartada: `noindex`; las páginas legales deben poder encontrarse.

**D2 — Dos componentes compartidos nuevos, sin texto propio de UI salvo claves.**
- `app-legal-page` (`src/app/shared/components/legal-page/`): recibe `title`, `intro` y `updated` (ISO) por `input()`, pinta el `<h1>`, la entradilla y la fecha (con `Intl.DateTimeFormat` según el idioma activo, que no necesita registrar locales y es seguro en SSR) y proyecta las secciones con `<ng-content>`. Un `<section>` hijo lleva `h2` y cuerpo con las clases de returns. OnPush, `host: { class: 'block' }`.
- `app-seller-details` (`src/app/shared/components/seller-details/`): lee `SELLER_DATA` y pinta razón social, NIF y dirección en un `<dl>`, con `<span data-pending class="italic">` cuando el valor es `null`, como returns. Etiquetas en `legal.seller.*`. El correo para derechos no entra: es de `LEGAL_DATA`.
Alternativa descartada: copiar la plantilla en cada página (cuatro copias del mismo marco). Alternativa descartada por ahora: que returns también los use (toca una página fusionada; queda como mejora).

**D3 — `LEGAL_DATA` junto a `SELLER_DATA`.** `src/app/features/legal/consts/legal.const.ts`: `InjectionToken<LegalData>` con `providedIn: 'root'` y `factory` que devuelve `LEGAL_DATA_PENDING`, igual que `SELLER_DATA`. Campos: `rightsEmail: string | null`, `conversationRetention: { amount: number; unit: 'months' | 'years' } | null`. Rellenar un campo es editar un único fichero y su spec, como en returns. `LEGAL_LAST_UPDATED = '2026-12-07'` (fecha de redacción) vive aquí. No se reutiliza `hola@sublimecraftart.es` como correo de derechos (decisión análoga a la del change 14 para devoluciones: lo decide el titular).

**D4 — Texto: solo hechos comprobables y lenguaje llano.** Cada apartado se escribe a partir de lo que el código hace o de lo que los specs ya fijan. Sin números de artículo de ley que no se puedan verificar, sin copiar textos de otras webs, sin cláusulas de relleno. Se puede nombrar la normativa en general (reglamento europeo de protección de datos, ley de servicios de la sociedad de la información, normativa de consumo) cuando el apartado la requiera. Lo que se desconozca: marcador «Pendiente de rellenar» o queda fuera y se lista en el ROADMAP. Texto marcado para revisión legal en el ROADMAP, igual que returns.

Contenido por página:
- **Aviso legal:** titular (`app-seller-details`), contacto publicado (correo y teléfono desde `environment`), dominio, objeto del sitio (tienda y taller de joyería artesanal, tote bags y talleres), propiedad de fotos y contenidos de Sublime, enlaces a terceros (WhatsApp, Instagram), remisión a la privacidad y los términos.
- **Privacidad:** (1) responsable (`app-seller-details` y `rightsEmail`); (2) formularios y WhatsApp: se abre WhatsApp con el mensaje, la web no lo guarda, desde ahí lo trata WhatsApp y quien atiende; (3) navegador: las dos claves, su finalidad, que no salen del dispositivo y cómo borrarlas; (4) terceros: Vercel (alojamiento, analítica que mide visitas), Supabase (catálogo e imágenes), Google Fonts, WhatsApp, Instagram, con qué recibe cada uno en términos generales (la dirección IP al servir recursos) y sin afirmar cookies ni anonimización; (5) conservación (`conversationRetention`); (6) derechos y cómo ejercerlos (`rightsEmail`) y reclamar ante la autoridad de control; (7) cambios y fecha.
- **Términos:** (1) objeto y quién vende (`app-seller-details`); (2) cómo se hace un pedido (WhatsApp, sin pago en la web, no formalizado hasta hablar); (3) pago por Bizum, Revolut o transferencia tras hablar (D7 del ROADMAP); (4) envío y entrega en mano: remite a `/envios-y-devoluciones` y a `/cuidados`; (5) piezas personalizadas: remite a returns; (6) desistimiento, daños y garantía: remite a returns, sin repetirlo; (7) propiedad intelectual de las piezas y fotos; (8) cambios y fecha. Sin ley aplicable ni jurisdicción: pregunta abierta.

**D5 — Claves i18n.** `legal.common.*` (marcador, «última actualización», etiquetas del bloque del titular, enlace a la política), `legalNotice.*`, `privacy.*`, `terms.*`, `seo.{legalNotice,privacy,terms}.{title,description}` y `footer.links.{legalNotice,privacy,terms}`. Cada apartado es un grupo (`title`, `p1`, `p2`, `items.*`); sin HTML en las claves, los enlaces van en la plantilla. Paridad es/en comprobada por `translations.spec.ts`. Los textos de cada apartado en ambos idiomas los escribe el `developer`, no se copian.

**D6 — Pie.** Fila nueva `LINKS_LEGAL` en `footer.const.ts` (tres enlaces), pintada bajo las columnas actuales y junto al copyright, con las mismas clases de enlace (≥44 px, `aria-current="page"` al estar en ella). `LINKS_FOOTER` no cambia, así que los tests que cuentan sus enlaces siguen válidos; el test global de enlaces del pie se ajusta (`footer.spec.ts` ~249). El menú móvil y la cabecera no los enlazan (spec de `site-navigation`).

**D7 — Enlace desde los formularios.** Una clave `legal.privacyLink` («Política de privacidad») y un `<a routerLink="/politica-de-privacidad">` tras la frase en `contact.html:~95`, `customize.html:~81` y `booking.html:~125`. Las frases existentes (`contact.dataNote`, `customize.dataNote`, `workshops.booking.privacy`) no cambian, así que los specs que las fijan siguen válidos. La nota de la propuesta sobre la incoherencia entre «esta web no guarda tus datos» y `localStorage` se resuelve en la política, que dice qué se guarda y qué no.

**D8 — Guardia de hechos en Node.** `e2e/legal-facts.spec.ts`, sin navegador, en el estilo de `e2e/toolchain.spec.ts`: recorre `src/**/*.ts` sin specs y comprueba (a) ninguna llamada `.insert(`, (b) ningún `document.cookie` ni `sessionStorage`, (c) las claves de `localStorage` leídas o escritas son exactamente `sublime.lang` y `sublime.cart.v1`, comparando con las constantes exportadas y con la lista que usa la política (`PRIVACY_STORAGE_KEYS`), y (d) los hosts `https://` de `src/index.html` son un subconjunto de los que la política nombra (`fonts.googleapis.com`, `fonts.gstatic.com`). El mensaje de fallo dice «actualiza la política de privacidad y este test». Falsos negativos conocidos: no detecta un host nuevo cargado desde un servicio; aceptable.

**D9 — Rendimiento.** Rutas con `loadComponent` perezoso; los componentes compartidos solo los usan las páginas perezosas. El pie, en cambio, vive en el paquete inicial y crece con su fila legal y los tres enlaces de formulario (`RouterLink` en contacto, personaliza y reservas, que son perezosos). Tope propio ampliado en la sección 5 de 453,4 kB a ≤ 455 kB (el presupuesto real de `angular.json` es 500 kB). Medido tras la sección 5: **paquete inicial 453,88 kB** (antes 453,12 kB, +0,76 kB), sin aviso de presupuesto.

**D10 — Datos del titular ya publicados.** El aviso legal muestra el correo y el teléfono que `environment` ya publica en `/contacto`. No añade ningún dato nuevo del titular.

## Decisiones de la sección 5

- **Aviso legal (5.0):** dos enlaces `routerLink` en párrafos propios bajo `legalNotice.others.p1` (que no cambia), con claves nuevas `legalNotice.others.privacyLink` y `legalNotice.others.termsLink` y la misma clase de enlace que `terms.html` (`min-h-11`, subrayado).
- **Pie (D6):** la fila legal va en un `<nav aria-label>` propio (`footer.sections.legal`) junto al copyright, separada de las columnas por `border-t border-outline-variant`. Los enlaces llevan las mismas clases que los de las columnas (`max-xl:min-h-11`: 44 px por debajo de `xl`, compactos desde `xl`, como el resto del pie), con `routerLinkActive` y `ariaCurrentWhenActive="page"`. Con `flex-wrap` caben a 320 px. `LINKS_FOOTER` no cambia.
- **Formularios (D7):** `legal.privacyLink` y la constante `PRIVACY_LINK_CLASS` (en `legal.const.ts`) se comparten entre los tres formularios. El enlace va dentro de la región `aria-live` justo tras la frase; los specs que buscaban «el enlace» del panel enviado ahora lo seleccionan por `a[href^="https://wa.me"]`. Se añadió `provideRouter([])` a los specs que montan esos componentes.
- **Guardia (D8):** `e2e/legal-facts.spec.ts` quita los comentarios antes de buscar, resuelve los argumentos de `localStorage` contra las constantes `const NOMBRE = '…'` de `src/` y compara con `PRIVACY_STORAGE_KEYS`; los hosts de `index.html` se comparan con `PRIVACY_INDEX_HOSTS` (nuevo en `privacy.const.ts`). Demostrado en rojo con cuatro mutaciones temporales.

## Risks / Trade-offs

- [El texto es de máquina y lo leerán como definitivo] → ROADMAP y el informe final lo marcan «sin revisión legal; conviene una gestoría»; los datos desconocidos se ven como «Pendiente de rellenar».
- [Una afirmación de la política deja de ser cierta cuando cambie el código] → la guardia D8 falla ante lo que más probablemente cambia (almacenamiento, `insert`, hosts nuevos).
- [Vercel Analytics recoge algo que la política no menciona] → la política no afirma ausencia de cookies ni anonimización y lo deja como pregunta abierta; no se puede verificar desde el repo.
- [Datos en `orders` o `custom_orders` de Supabase] → no descritos; pregunta abierta. Si existen, la política debe ampliarse antes de publicarla como definitiva.
- [Publicar con el titular en «Pendiente de rellenar»] → ya es el caso de `/envios-y-devoluciones`; sigue siendo la tarea urgente del usuario.
- [Tres páginas en un change contra la regla de la configuración] → excepción a aprobar en la parada 1; commits por sección y por página.
- [El pie crece en móvil] → la fila legal debe caber a 320 px sin desbordar; se comprueba con e2e.

## Migration Plan

1. Rama `feat/legal-pages` desde `develop`.
2. Sección 1: datos y componentes compartidos (sin rutas).
3. Secciones 2 a 4: una página por sección (aviso, privacidad, términos), cada una con ruta, i18n, sitemap, SSR y e2e propios.
4. Sección 5: pie y enlaces desde los formularios, con la guardia de hechos.
5. Sección 6: batería completa, ROADMAP y cierre.

Marcha atrás: cada sección es un commit independiente en verde; las secciones 2 a 5 se pueden revertir sin afectar al resto del sitio. No hay migraciones de datos ni SQL.

## Open Questions

- Titular: razón social, NIF y dirección (`SELLER_DATA`), correo de derechos y conservación (`LEGAL_DATA`).
- ¿Qué recoge Vercel Web Analytics y está activado en el panel?
- ¿Hay datos reales en `orders` y `custom_orders` de Supabase?
- Ley aplicable y jurisdicción, venta fuera de España, textos sobre menores (talleres).
- ¿Google Fonts se autoalojan (change aparte)?

## Ronda 1 de correccion: enlace de privacidad en los formularios

Decision: la region viva pierde su `gap` y el panel de envio recibe el mismo espacio como `mt-*`, de modo que la nota y el enlace quedan pegados sin cambiar el DOM que esperan los tests. El enlace pasa de `items-center` a `items-start`: la caja sigue midiendo 44px (`min-h-11`) pero el texto queda arriba, pegado a la nota, y el relleno de la zona pulsable cae por debajo. Medido en Chrome (e2e/privacy-link.spec.ts): 4px de solape entre cajas de texto, es decir, sin aire visible, y 44px de alto, a 320 y a 1280px en contacto, personaliza y talleres. Se mantiene el color deep-moss subrayado: el enlace es el unico elemento interactivo de la frase y el subrayado mas el color distinto lo anuncian como tal; igualarlo al de la nota lo ocultaria.

## Cifras finales (6.1, 2026-12-09, árbol `bb2055a` más los ajustes de specs)

| Medida | Resultado |
|---|---|
| Unitarios | 1393 en verde |
| Cobertura | sentencias 99,62 %, ramas 96,08 %, funciones 98,99 %, líneas 99,85 % |
| e2e (`--grep-invert @dev`) | 442 en verde, en una sola pasada |
| Hidratación (`@dev`) | 8/8 (el test de consola recorre las 14 rutas, incluidas las tres legales) |
| `test:ssr` | 14 rutas |
| Paquete inicial | 453,88 kB (antes 452,39; tope propio ampliado a 455; presupuesto 500) |
| `lint`, `lint:tokens` | ok |

Subida de 1,49 kB sobre la línea base: la ruta de las tres páginas y la fila legal del pie, que vive en el paquete inicial. Las páginas son perezosas (el chunk del aviso pesa unos 6,6 kB).
