# Design

## Context

Ver `proposal.md`. Estado medido el 2026-12-06 sobre `develop` (`94c5cd3`): paquete inicial 532.892 B = `main` 84.151 + `styles` 84.951 + núcleo Angular 232.239 + router/common 118.988 + seis trozos pequeños (~12.600). `angular.json` fija aviso a 500 kB y error a 1 MB; no se toca. Tailwind v4 usa autodetección de fuentes (`@import 'tailwindcss'` sin `@source`) y escanea todo lo no ignorado por `.gitignore`, incluidos `openspec/`, `docs/`, `odd/`, `graphify-out/` y `e2e/`. Supabase no está en el paquete inicial. `SeoService` lee `route.data['seo']` (una clave string) en cada `NavigationEnd`.

## Goals / Non-Goals

**Goals:** bajar el paquete inicial de 500 kB con margen y sin pérdida visible; que el título de `/cuidados` y el indexado sean correctos y estén cubiertos por tests; cerrar los tres defectos de accesibilidad conocidos; dejar el ROADMAP al día.

**Non-Goals:** ver `proposal.md`. Además: no se reescribe `SeoService`, no se introduce un sistema de rutas con metadatos por idioma, no se optimiza el CSS a mano (solo se acota qué escanea Tailwind).

## Decisions

**D1 — Título de care: cambiar solo `seo.care.title`.** «Cuidados y tiempos | Sublime» / «Care & times | Sublime». La descripción ya dice «tiempos de fabricación y envío». Ningún test cita el título actual (comprobado).

**D2 — `noindex` por dato de ruta, no por clave i18n.** `data: { seo: 'cart', noindex: true }` y `SeoService` añade/retira `<meta name="robots" content="noindex">` en cada navegación (siempre retira el anterior). Alternativa descartada: clave de texto `seo.cart.robots` (no es texto). Alternativa descartada: cambiar `data.seo` a objeto (rompe `toEqual({seo:...})` en tres specs y no aporta). Los tests de rutas de carrito se actualizan; los de joyería y tote bags no cambian.

**D3 — Sitemap y robots siguen estáticos.** Se añade `/talleres` y se escribe un test que lee `public/sitemap.xml` y `public/robots.txt` y los compara con las rutas de `app.routes.ts` que llevan `seo` y no `noindex` (así una ruta nueva sin entrada en el sitemap falla). Alternativa descartada: generar el sitemap en la compilación (toca configuración de build, fuera de alcance).

**D4 — Metadatos sociales.** `apply()` añade `twitter:title`, `twitter:description` (mismos textos) y `twitter:image` (misma URL que `og:image`); `og:image:alt` sale de una clave nueva `seo.imageAlt` (es y en) describiendo la foto del hero, redactada mirando `rc-hero-background.png`. Una sola imagen para todas las páginas, como hoy.

**D5 — Presupuesto: palancas en orden de riesgo creciente, medir tras cada una** (`npm run build` y suma de los ficheros que carga `dist/Sublime/browser/index.html`).
1. *Fuentes de Tailwind*: `@import 'tailwindcss' source(none);` más `@source "../src";` (y lo que haga falta de `public/`). Riesgo: una clase que solo se escriba fuera de `src/` deja de existir. Mitigación: `npm run lint:tokens`, tests de e2e con capturas y comparar el CSS antes y después (lista de clases eliminadas revisada a mano).
2. *Analytics diferido*: sacar `inject()` de `main.ts` y llamarlo tras la hidratación (`afterNextRender` o `requestIdleCallback`) mediante `import('@vercel/analytics')`, solo en navegador. Efecto: sale del paquete inicial y deja de pedir el script antes de arrancar. Riesgo: se pierde alguna visita muy corta; aceptado.
3. *Panel del carrito en CSS*: sustituir el trigger `slideDrawer` por clases con transición (`translate-x-full` ↔ `translate-x-0`, `duration-300`, `motion-reduce:transition-none`) y mantener el panel montado hasta que acabe la salida. Retirar `provideAnimations()` y `shared/animations/slide-drawer.animation.ts`. Es la palanca más grande (se espera 15-25 kB, sin medir) y la de más riesgo: el montaje/desmontaje con `@defer`/`@if` y el bloqueo de foco/desplazamiento ya existen y se vuelven a probar. Alternativa descartada: `provideAnimationsAsync()` (sigue trayendo el módulo, aunque diferido, y está en desuso).
4. *Locale `es`*: solo si tras 1-3 falta margen. Sustituir `registerLocaleData` eager por registro bajo demanda si las pipes de fecha/moneda lo permiten sin parpadeo.
Se detiene al bajar de 500 kB con al menos 5 kB de margen. Si tras 1-3 no se llega, se informa al usuario antes de seguir.

**D6 — Foco del menú.** El cierre por la capa (`onPointerDown` fuera del panel) y por Atrás restaura el foco al botón **solo si el foco estaba dentro del menú** (`host.contains(document.activeElement)` antes de cerrar), nunca si la visitante pulsó otro control. Esc ya lo hace. `onFocusOut` no restaura (el foco ya fue a otro sitio a propósito).

**D7 — `aria-controls` condicional.** `[attr.aria-controls]="menuOpen() ? menuPanelId : null"`. Sustituye la decisión D-2 de `layout-navbar-footer` (el panel sigue en `@if`, que es lo que evita una región vacía para lectores). El test que la fijaba se invierte.

**D8 — Pie con sección activa.** `routerLinkActive` con `ariaCurrentWhenActive="page"` en los enlaces del pie, con `exact` solo en la portada si la hubiera; mismo criterio que la cabecera. Sin cambio visual salvo `aria-current` (el estilo activo del pie, si se quiere, es otro change: el hover ya difiere de la cabecera y se anota, no se arregla).

**D9 — `priority` en la foto de `/personaliza`** (`NgOptimizedImage`, es la imagen que más pinta y avisa NG02952). Una línea; se comprueba que el aviso desaparece en `build:dev`.

**D10 — ScrollReveal: decisión del usuario.** Si se borra: directiva, `scroll-reveal.spec.ts`, `openspec/specs/scroll-reveal-directive/` (REMOVED con razón y migración) y la nota de memoria; el comentario de `e2e/screenshots.spec.ts:10` se ajusta. Si se conserva: no se toca nada y se anota en el ROADMAP «sin usos, conservada a propósito».

## Risks / Trade-offs

- [Quitar fuentes a Tailwind pierde una clase usada solo fuera de `src/`] → comparar la lista de clases antes/después, capturas e2e, `lint:tokens`.
- [El panel del carrito en CSS cambia el comportamiento de foco/animación] → los tests unitarios y e2e del panel (apertura, cierre, Esc, bloqueo de desplazamiento, movimiento reducido) deben pasar sin cambiar su intención; añadir un caso de movimiento reducido.
- [Analytics diferido cuenta menos visitas muy cortas] → aceptado; no hay dato de negocio que dependa de ello.
- [El margen puede no alcanzar con 1-3] → palanca 4 y, si no, parar y consultar; no se cambia el presupuesto.
- [`noindex` solo con meta etiqueta: el HTML prerenderizado ya lo lleva, pero un cambio de ruta en cliente lo gestiona `SeoService`] → test unitario y e2e de ida y vuelta carrito ↔ otra página.

## Migration Plan

Sin migración de datos. Orden de despliegue: normal (PR a `develop`). Marcha atrás: revertir el commit de la palanca que cause problema; cada palanca va en su propio commit.

## Open Questions

- Redacción de `seo.imageAlt` y del título de care en inglés («Care & times») para Ester: texto de máquina, se añade a la tabla del ROADMAP.
