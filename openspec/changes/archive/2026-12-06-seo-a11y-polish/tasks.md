# Tasks

## 1. Metadatos y rastreo (SEO)

- [x] 1.1 Cambiar `seo.care.title` a «Cuidados y tiempos | Sublime» / «Care & times | Sublime» en es y en; test unitario del título de care en los dos idiomas y e2e del título del documento de `/cuidados`.
- [x] 1.2 `SeoService`: añadir `twitter:title`, `twitter:description`, `twitter:image` y `og:image:alt` (clave nueva `seo.imageAlt` en es y en, texto redactado mirando la foto); tests de que `twitter:*` coincide con `og:*` y de que cambia con el idioma.
- [x] 1.3 `noindex` por dato de ruta (`data.noindex`) en `/carrito`; `SeoService` añade y retira `<meta name="robots">` en cada navegación; actualizar `cart.spec.ts` y tests de `SeoService`; e2e carrito → otra página sin `noindex`.
- [x] 1.4 Añadir `/talleres` a `public/sitemap.xml` y escribir un test que compara sitemap y `robots.txt` con las rutas con `seo` y sin `noindex` de `app.routes.ts` (falla si falta una ruta o sobra `/carrito`).
- [x] 1.5 `npm test`, `npm run lint`, `npm run lint:tokens` en verde; commit de la sección.

## 2. Accesibilidad

- [x] 2.1 Pie: `routerLinkActive` + `ariaCurrentWhenActive="page"` en sus enlaces; tests del pie (activo y no activo) y comprobación e2e de `aria-current` en pie y cabecera.
- [x] 2.2 Navbar: `aria-controls` solo con el menú desplegado (invertir el test de `navbar.spec.ts` que lo fijaba) y foco al botón al cerrar por la capa o por Atrás **solo si el foco estaba dentro del menú**; tests unitarios de los tres casos (foco dentro, foco en otro control, Esc) y e2e del foco tras cerrar.
- [x] 2.3 `priority` en la foto de `/personaliza`; comprobar con `npm run build:dev` que desaparece NG02952. _Nota: `priority` cierra NG02955 (LCP); NG02952 persiste (foto 512x512 pintada a 457x572 con `object-cover`) y queda en «Change 16: pendientes» del ROADMAP._
- [x] 2.4 Lint, tests y commit de la sección.

## 3. Paquete inicial ≤ 500 kB

- [x] 3.1 Medir y registrar la base (suma de los ficheros que carga `dist/Sublime/browser/index.html`) y la lista de clases CSS generadas; guardar ambas en el commit message o en `design.md`.
- [x] 3.2 Palanca A: acotar las fuentes de Tailwind a `src/` y `public/`; comparar clases antes y después (ninguna usada desaparece), `lint:tokens`, e2e de capturas; medir.
- [x] 3.3 Palanca B: cargar Vercel Analytics tras la hidratación y solo en navegador (fuera de `main.ts`); test de que no se carga en servidor y de que no hay error de consola fuera de Vercel; medir.
- [x] 3.4 Palanca C: panel del carrito con transiciones CSS (con `motion-reduce`), retirar `provideAnimations()` y `slide-drawer.animation.ts`; tests del panel (abrir, cerrar, Esc, bloqueo de desplazamiento, movimiento reducido) y e2e del carrito; medir.
- [x] 3.5 Palanca D solo si el margen es inferior a 5 kB tras A-C: locale `es` bajo demanda; si aun así no se llega a 500 kB, parar y consultar al usuario. (No necesaria: tras A-C el margen es de 54,5 kB; no se toca el locale.)
- [x] 3.6 `npm run build` sin aviso de presupuesto, `npm run test:ssr`, `npm run test:e2e` y lint verdes; commit de la sección con las cifras medidas.

## 4. Limpieza y decisión de ScrollReveal

- [x] 4.1 Eliminar `footer.tagline` (es y en) y su uso en el host de `language-switcher.spec.ts` y el comentario de `footer.spec.ts`; quitar `styleUrl` y `badge.scss` vacío; tests y lint verdes.
- [x] 4.2 **Decidido por el usuario (2026-12-06): borrar.** Eliminar `ScrollRevealDirective`, su spec, `openspec/specs/scroll-reveal-directive` (delta REMOVED con razón y migración: git conserva el historial) y ajustar el comentario de `e2e/screenshots.spec.ts`; verificar con `grep -r appScrollReveal src e2e` vacío y tests verdes.
- [x] 4.3 Actualizar `openspec/ROADMAP.md`: fila 16 (hecho, cifras), `/cuidados` y `/contacto` ya con `<h1>`, claves muertas ya borradas, bundle, `/carrito` noindex, `aria-controls`, pie activo y decisión de ScrollReveal; añadir el texto nuevo a la tabla de «texto pendiente de revisión» (`seo.imageAlt`, título de care).
- [x] 4.4 Commit de la sección.

## 5. Verificación final

- [x] 5.1 `npm run test:coverage` (≥ 80 % por fichero tocado), `npm run lint`, `npm run lint:tokens`, `npm run build`, `npm run test:ssr`, `npm run test:e2e` y `npm run test:e2e:hydration` (tras `build:dev`) en verde, con las cifras anotadas.

_Verificación 5.1 (qa, 2.ª pasada, HEAD 85c12bf + tests 93063c5): 1364 tests unitarios, lint, lint:tokens, build sin aviso de presupuesto (paquete inicial 445,12 kB), test:ssr, 363 e2e y hidratación 5/5, todo en verde._
