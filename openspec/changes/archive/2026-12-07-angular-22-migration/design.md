# Design

## Context

Ver `proposal.md`. Estado medido el 2026-12-06 sobre `develop` (`bf6fabf`), Node local 26.10.0, Vercel `24.x`.

- `@angular/core`, `common`, `compiler`, `forms`, `router`, `platform-*` y `compiler-cli` en 21.2.26 (fijados sin `^`); `build` y `ssr` en 21.2.30; `@angular/cli` ^22.3.0 y `angular-eslint` ^22.8.0 ya en la 22. `ng update` ofrece `core` 22.3.2. `@angular/build` y `@angular/ssr` tienen 22.3.0 como última.
- `@angular/core` 22 exige Node `^22.22.3 || ^24.15.0 || >=26`; `compiler-cli` y `build` 22 piden TypeScript `>=6.0 <6.1` (hoy 5.9.2; última 6.0.x: 6.0.3).
- App zoneless sin `zone.js`; SSR con `AngularNodeAppEngine`; tests con Karma + Jasmine; e2e con Playwright.
- Un componente huérfano, `app-modal`, es el único consumidor de `@angular/cdk`.

### Línea base (a conservar o mejorar)

| Medida | Valor |
|---|---|
| Tests unitarios | 1367 en verde, cobertura de sentencias 99,61 % (final: 1340; 1367 − 30 del componente `app-modal` borrado + 3 nuevos; sin regresión) |
| e2e (`--grep-invert @dev`) | 370 en verde (final: 374, con los 4 de `toolchain.spec.ts`) |
| Hidratación (`@dev`) | 8 en verde |
| Paquete inicial | 444,84 kB (presupuesto 500 kB) |
| `test:ssr` | 11 rutas renderizadas (reconfirmado el 2026-12-06; la cifra anterior, 7, estaba desfasada) |
| `npm audit` | 11 paquetes: 1 crítica, 3 altas, 6 moderadas, 1 baja (todas de herramientas de desarrollo) |

La tarea 1.1 la reconfirmó con comandos el 2026-12-06 antes de tocar nada: 1367 unitarios en verde (sentencias 99,61 %, ramas 96,15 %, funciones 98,97 %, líneas 99,85 %), paquete inicial 444,84 kB (118,59 kB transferidos), 370 e2e listados en 25 ficheros, y `npm audit` con 11 paquetes (1 crítica, 3 altas, 6 moderadas, 1 baja). Solo difería el recuento de `test:ssr`. Tras la sección 1 (sin `app-modal`, `@angular/animations` ni `@angular/cdk`) el paquete inicial mide 444,44 kB.

## Goals / Non-Goals

**Goals:** una sola versión mayor de Angular, sin dependencias ni código sin uso, runtime declarado y las mismas garantías de calidad que antes, sin cambio visible.

**Non-Goals:** ver `proposal.md`. Además: no se reestructura la configuración de Karma más allá de quitar un launcher sin uso, y no se adoptan APIs nuevas de la 22 que no sustituyan a una obsoleta que el proyecto ya use.

## Decisions

**D1 — Primero retirar, luego migrar.** Quitar `app-modal`, `@angular/animations` y `@angular/cdk` antes de `ng update` reduce lo que la migración tiene que tocar y evita actualizar paquetes que se van a borrar (`ng update` ofrece `cdk` 22 que no hace falta). Alternativa descartada: migrar y limpiar después (el diff de la migración mezcla cambios útiles con ruido).

**D2 — `ng update` en un árbol limpio, un commit por paso verde.** Se ejecuta `npx ng update @angular/core@22 @angular/cli@22` tras confirmar `git status` limpio, se revisa cada migración que reporte y se corrige lo que rompa antes de confirmar. `ng update` no se ejecuta antes de la aprobación de la propuesta. Alternativa descartada: editar `package.json` a mano (se pierden las migraciones automáticas).

**D3 — Versiones fijadas sin `^`, como hoy.** El repositorio fija los `@angular/*` y TypeScript con versión exacta; se mantiene: `core` 22.3.2, `build` y `ssr` 22.3.0 y el resto según lo que `ng update` resuelva, y TypeScript 6.0.3. Si `ng update` escribe `^`, se vuelve a fijar. Así dos instalaciones distintas no resuelven versiones distintas.

**D4 — TypeScript `6.0.3`, no la última.** La dist-tag `latest` es 7.0.2 y `compiler-cli` 22 solo admite `>=6.0 <6.1`. `typescript-eslint` 8.74 declara `>=4.8.4 <6.1.0`: se sube a 8.74.0 si hace falta para satisfacer la peer.

**D5 — Cambios de configuración solo los forzados.** `angular.json`, `tsconfig*.json` y `eslint.config.js` se tocan únicamente si `ng update`, el compilador de TypeScript 6 o el lint los exigen, con el mínimo cambio. Cada uno se anota en la tabla «Cambios de configuración» de abajo, con el motivo y el error que lo provocó. Un cambio que no tenga error asociado no entra.

**D6 — `provideAppInitializer` para el idioma y el locale.** `APP_INITIALIZER` con `multi: true` (en `app.config.ts`, antes de esta migración) pasa a `provideAppInitializer(() => inject(LangDetectorService).detect())`, y el provider de cadena `'APP_INIT'` (que ejecuta `registerLocaleData` al evaluar el fichero) pasa a `provideAppInitializer(() => registerLocaleData(localeEs))`. El orden relativo se conserva (locale primero, idioma después, SEO al final). Test unitario del locale registrado y e2e de idioma existentes.

**D7 — Guardia de coherencia como spec de Playwright en Node**, como el del sitemap (`e2e/sitemap.spec.ts`): lee `package.json`, `node_modules/@angular/compiler-cli/package.json` y recorre `src/` buscando imports. Comprueba tres cosas: mismo major en `@angular/*`, `engines.node` presente y `typescript` dentro de la peer de `compiler-cli` (comparación sencilla de `>=A <B`, sin dependencia nueva), y ausencia de `@angular/animations` y `@angular/cdk` en `package.json` y en los imports de `src/`.

**D8 — Auditoría: medir, no prometer.** `npm audit` se registra antes (línea base) y después. Karma 6.4.4 mantiene `glob` 7 y `rimraf` 3, así que las moderadas de esa cadena pueden quedar. Eso, y el cambio a Vitest, se anota como pendiente.

**D9 — `engines.node` copia el rango de `@angular/core`.** `^22.22.3 || ^24.15.0 || >=26`. Vercel usa `24.x`, que debería resolver un parche ≥ 24.15; se verifica en el build de la vista previa de la PR (ver Riesgos).

### Cambios de configuración (se rellena durante la implementación)

| Fichero | Cambio | Motivo / error que lo provocó |
|---|---|---|
| `package.json` | `@angular/*` 21 a 22.3.2 (`build` y `ssr` 22.3.0), `typescript` 6.0.3, `typescript-eslint` 8.74.0, `@angular/cli` fijado a 22.3.0 | `ng update` rechazó la migración por peers `^21` de `build` y `ssr`; `build` 22 exige TypeScript `>=6.0 <6.1` |
| `package.json` | `istanbul-lib-instrument` 6.0.3 (devDependency nueva) | `npm run test:coverage` fallaba tras subir `@angular/build`: «The 'istanbul-lib-instrument' package is ...» (en la 22 es peer opcional y ya no viene incluido) |
| `package.json` | `@types/node` 24.19.4, `karma` 6.4.4, `jasmine-core` 5.13.0 | Tarea 2.3: `ng update` había subido `@types/node` a 26; se deja en la 24 por el Node de Vercel |
| `tsconfig*.json`, `angular.json`, `eslint.config.js` | Ninguno | `ng update` quiso suprimir `nullishCoalescingNotNullable` y `optionalChainNotNullable` en `tsconfig.app.json` y `tsconfig.spec.json`: revertido, sin error asociado (`tsc` y `ng build` pasan sin ellos) |

### Migraciones de `ng update` (22.3.2)

| Migración | Resultado |
|---|---|
| `canMatch` tercer argumento | sin cambios |
| `ChangeDetectionStrategy.Eager` | Aplicada a `app.ts` y 12 specs. Revertidas en los specs (componentes anfitriones de test; los 1340 tests pasan con el nuevo valor por defecto OnPush). En `app.ts` se usa `OnPush` en vez de `Eager` porque el lint `prefer-on-push-component-change-detection` rechaza `Eager` y el raíz solo contiene `<router-outlet />` |
| `withXhr` | Solo tocaba `transloco-loader.spec.ts`: revertido (el spec usa `provideHttpClientTesting`, pasa igual) |
| `withNoIncrementalHydration()` en `app.config.ts` | Conservada: mantiene el comportamiento previo a la 22; la hidratación incremental es de la sección 4 |
| `$safeNavigationMigration()` | Aplicada a `collection-chapter.html` y `tote-bag-card.html`; revertida: es una ayuda transitoria y las entradas de `app-card-media` aceptan `undefined` |
| Extended diagnostics en tsconfig | Revertido (ver tabla de arriba) |
| `strictTemplates: false` | sin cambios |
| `withFetch()` | No lo reportó `ng update`, pero el `.d.ts` de `@angular/common/http` lo marca `@deprecated` («`FetchBackend` is the default»): retirado en la tarea 3.1 |

Notas de la 22 que afectan: el valor por defecto de `changeDetection` es OnPush (el proyecto ya lo declara); `@angular/build` pide `istanbul-lib-instrument` como peer para la cobertura.

## Risks / Trade-offs

- [La 22 trae cambios de comportamiento que este análisis no conoce: las versiones nuevas son posteriores al conocimiento del modelo] → leer la guía oficial de actualización y las notas de cada migración que `ng update` reporte antes de aceptarlas, y apoyarse en la batería completa (unitarios, e2e, hidratación, SSR).
- [TypeScript 6 es más estricto o cambia opciones por defecto] → compilar tras cada paso, corregir el código antes que relajar `tsconfig`, y registrar cualquier cambio de config en la tabla.
- [Vercel resuelve un parche de Node 24 inferior a 24.15] → el build de la vista previa de la PR lo mostrará; si falla, fijar la versión en el panel de Vercel (acción del usuario, no del repositorio).
- [El hook de pre-commit corre lint y la cobertura completa y tarda] → un commit por sección, no por tarea.
- [Karma/Jasmine pueden chocar con el builder 22] → comprobar las peers antes de subir `jasmine-core` y no cruzar un major sin necesidad.
- [Una dependencia retirada la usa algo que el grep no ve (config, scripts)] → el grep cubre `src/`, `e2e/`, `scripts/` y los ficheros de configuración, y el build, los tests y el SSR deben seguir en verde.
- [`@angular/cdk` puede volver a hacer falta] → recuperable desde git; el requisito retirado queda documentado con su migración.

## Migration Plan

1. Rama `feat/angular-22-migration` desde `develop`; árbol limpio.
2. Retirar lo muerto y comprobar en verde (sección 1).
3. `ng update` y TypeScript 6; arreglar lo que rompa (sección 2).
4. Obsoletos, `engines` y guardia (sección 3).
5. Batería completa, auditoría y cierre (sección 4).

Marcha atrás: cada sección es un commit independiente en verde, así que se puede revertir el último sin deshacer los anteriores; la retirada de código muerto no depende de la 22. `main` y `develop` no se tocan hasta la PR del usuario.

## Open Questions

- Cuáles de los obsoletos que señale la 22 aparecerán: se sabrá al compilar. No cambia el alcance, solo qué ficheros toca la tarea 3.1.


### Resultado de la sección 2 (Angular 22.3.2, TypeScript 6.0.3)

| Medida | Antes (tras sección 1) | Después |
|---|---|---|
| Tests unitarios | 1340, sentencias 99,61 % | 1340, sentencias 99,61 % (ramas 96,07 %, funciones 98,97 %) |
| Paquete inicial | 444,44 kB | 452,39 kB (presupuesto 500 kB, sin aviso). Subida de unos 8 kB tras pasar a Angular 22; no se ha aislado su causa y queda holgura de 47 kB |
| `test:ssr` | 11 rutas | 11 rutas |
| e2e (`--grep-invert @dev`) | 370 | 370 en verde |
| `npm audit` | 11: 1 crítica, 3 altas, 6 moderadas, 1 baja | 11: 1 crítica, 3 altas, 6 moderadas, 1 baja (igual) |

Auditoría tras la migración: crítica `cross-spawn`; altas `engine.io`, `socket.io-adapter`, `ws`; moderadas `@angular/build`, `glob`, `karma`, `karma-jasmine`, `karma-jasmine-html-reporter`, `rimraf`; baja `minimatch`. Todas cuelgan de Karma (cadena `glob` 7 / `rimraf` 3 / `socket.io`) y de `@angular/build` por su dependencia opcional de Karma; no llegan al bundle ni a producción. Se resuelven al dejar Karma (Vitest), pendiente de la sección 4. `karma-jasmine` 5.1.0 sigue anclado a su propio `jasmine-core` 4.6.1.

### Obsoletos (tarea 3.1)

Avisos recogidos con `npm run build`, `npx ng test --watch=false` y `npm run lint` (2026-12-06, Angular 22.3.2, Node 26.10.0).

| Aviso | Qué se hizo |
|---|---|
| `withFetch()` marcado `@deprecated` en `node_modules/@angular/common/types/http.d.ts` (`FetchBackend` es ya el backend por defecto) | Retirado de `app.config.ts` (`provideHttpClient()`); `transloco-loader.spec.ts`, `e2e/language.spec.ts` y el resto de la batería siguen en verde |
| `DEP0205 module.register() is deprecated` (Node 26) en build y test | Se deja: lo emite una herramienta (CLI/esbuild) al arrancar, no código del proyecto, y no tiene sustituto que podamos aplicar |
| `404: /test-piece.jpg` de Karma | Se deja: es un aviso de un fixture de test, no una obsolescencia |
| `DOCUMENT` desde `@angular/common` | No aplica: la 22 no emite aviso y el proyecto no lo importa |
| `ɵcmp` en specs | Se deja: uso interno deliberado en tests |

`engines.node` se copia literalmente de `@angular/core` 22.3.2: `^22.22.3 || ^24.15.0 || >=26.0.0` (equivale a `>=26`).
