# Proposal

## Why

Cierre del rediseño (change 16). La web funciona y se ve bien, pero: el título de `/cuidados` en buscadores («Cuidados y envíos») no coincide con el nombre que ya usan cabecera, menú, pie y titular («Cuidados y tiempos»); `/carrito` es indexable aunque es una pantalla personal; el sitemap omite `/talleres`; el paquete inicial mide 532,89 kB frente al presupuesto de 500 kB; el pie no marca la sección activa, el foco se pierde al cerrar el menú sin Esc y `aria-controls` apunta a un id que no existe con el menú plegado. Además hay código muerto (directiva sin usos, clave de i18n, SCSS vacío) y filas del ROADMAP desfasadas.

## What Changes

- **Título de `/cuidados`**: «Cuidados y tiempos | Sublime» / «Care & times | Sublime», igual que el nombre de la sección. La descripción ya habla de tiempos y no cambia.
- **Indexado**: `/carrito` sale con `noindex`; `/talleres` entra en `sitemap.xml`; el sitemap y `robots.txt` pasan a tener test.
- **Metadatos sociales**: `twitter:title`, `twitter:description`, `twitter:image` y `og:image:alt` coherentes con los `og:*` actuales (alt por Transloco, es y en).
- **Paquete inicial ≤ 500 kB** (hoy 532.892 B; hay que quitar ≥ 33 kB), midiendo tras cada palanca: (a) limitar las fuentes que escanea Tailwind a `src/` (hoy lee `openspec/`, `docs/`, `odd/`, `graphify-out/`, `e2e/`); (b) cargar Vercel Analytics tras el arranque en vez de en `main.ts`; (c) pasar el panel del carrito de `@angular/animations` a CSS y retirar `provideAnimations()`; (d) registrar el locale `es` fuera del camino crítico si aún falta margen. Se aplican en ese orden y se paran al bajar de 500 kB con margen.
- **Accesibilidad**: el pie marca la página actual (`aria-current="page"`); `aria-controls` del botón de menú solo existe mientras el panel existe; el foco vuelve al botón del menú al cerrar por clic fuera, salida de foco o Esc, y al navegar con un enlace del menú el foco queda en un lugar útil (principio de la página); `priority` en la foto de `/personaliza` (avisa NG02952).
- **Limpieza**: eliminar `footer.tagline` (es y en) y su uso en el host de test; quitar `styleUrl` y el `badge.scss` vacío; actualizar en `openspec/ROADMAP.md` las filas desfasadas (`/cuidados` y `/contacto` ya tienen `<h1>`; claves muertas ya borradas; `/talleres` y bundle).
- **ScrollRevealDirective** (0 usos): decisión del usuario, ver «Decisiones pendientes». Decidido el 2026-12-06: se borra.

Sin frames de Figma ni de Stitch: se juzga contra `docs/DESIGN.md` y el estado actual.

## Non-goals

- `hreflang` y URLs por idioma (el idioma es de cliente), JSON-LD, página 404 real (el comodín sigue redirigiendo a la portada).
- Política de privacidad, términos, aviso legal, cookies.
- Migración a Angular 22 (change 17) y cambio de versiones de dependencias.
- Tocar `angular.json` (el presupuesto de 500 kB no se cambia), `tsconfig*`, `eslint.config.*` o `.gitignore`.
- Rediseño visual: el panel del carrito conserva su movimiento (300 ms, deslizar desde la derecha).

## Decisiones

- **ScrollRevealDirective: borrar (usuario, 2026-12-06).** Se borran la directiva, su spec unitario y `openspec/specs/scroll-reveal-directive` (delta `REMOVED` con razón y migración). Ninguna plantilla la usa, el tree-shaking ya la deja fuera del paquete y su requisito «los elementos se renderizan visibles en el servidor» describe un comportamiento que nadie ejerce. El historial de git la conserva. La alternativa descartada era conservarla tal cual y anotar que sigue sin usarse (decisión del 2026-12-01).

## Capabilities

### New Capabilities
- `seo-metadata`: lo que cada página publica para buscadores y redes (título, descripción, canónica, imagen social, indexado) y el contenido del sitemap y de `robots.txt`.
- `performance-budget`: el paquete inicial de la aplicación no supera 500 kB.

### Modified Capabilities
- `site-navigation`: el pie señala la sección activa; el control del menú solo referencia un panel que existe y el foco vuelve a él al cerrar; el nombre de `/cuidados` incluye el título del documento.

## Impact

`public/i18n/{es,en}.json`, `src/app/core/services/seo/*`, `src/app/app.routes.ts` (dato `noindex` de `/carrito`), `public/sitemap.xml`, `src/tailwind.css`, `src/main.ts`, `src/app/app.config.ts`, `shared/animations/slide-drawer.animation.ts` y `cart-drawer`, `navbar`, `footer`, `badge`, `customize.html`, `language-switcher.spec.ts`, specs unitarias y e2e afectadas (`cart.spec.ts`, `jewelry.spec.ts`, `tote-bags.spec.ts` si cambia la forma de `data`), `openspec/ROADMAP.md`. Sin dependencias nuevas ni cambios de datos.
