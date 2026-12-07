# Proposal

## Why

El proyecto está en Angular 21.2.x con las versiones mezcladas: `@angular/cli` y `angular-eslint` ya están en la 22 y el resto de `@angular/*` sigue en la 21.2. Además arrastra dependencias y código que nadie usa: `@angular/animations` (0 usos, y obsoleto en la 22), `@angular/cdk` (solo lo usa un componente huérfano, `app-modal`), un token `'APP_INIT'` falso, `APP_INITIALIZER` obsoleto, una constante y dos imágenes sin referencias. `npm audit` da hoy 11 paquetes con vulnerabilidades (1 crítica, 3 altas), todas de herramientas de desarrollo. Migrar ahora, con el código ya limpio, es la ruta más corta y la que menos superficie deja que migrar.

## What Changes

- **Retirar antes de migrar** (cada paso en verde):
  - Componente `app-modal` y su spec; `docs/SPEC.md` deja de citarlo.
  - Dependencias `@angular/animations` y `@angular/cdk`.
  - Constante `DEFAULT_LIMIT`, `public/icons/rc-wind.png` y `public/icons/rc-paintbrush.png`.
  - Launcher `ChromeHeadlessNoSandbox` de `karma.config.js`, declarado y sin usar.
  - `APP_INITIALIZER` y el provider falso `'APP_INIT'`: pasan a `provideAppInitializer`.
- **Migrar a Angular 22.3.x** con `ng update`: `core`, `common`, `compiler`, `forms`, `router`, `platform-browser`, `platform-server`, `ssr`, `build`, `cli`, `compiler-cli`. Todos en el mismo major.
- **TypeScript 6.0.x** (`~6.0.3`), que exigen `compiler-cli` y `build` 22 (`>=6.0 <6.1`). `typescript-eslint` 8.74 lo admite. No se usa TypeScript 7.
- **Herramientas**: `@types/node` alineado con Node 24 (el de Vercel), y `karma` y `jasmine-core` a lo último compatible.
- **Runtime declarado**: `engines.node` en `package.json` con el rango que exige la 22 (`^22.22.3 || ^24.15.0 || >=26`).
- **Guardia de coherencia**: un test que falla si los `@angular/*` no comparten major, si falta `engines` o si reaparecen `@angular/animations` o `@angular/cdk`.
- **Obsoletos que señale la migración** (p. ej. `DOCUMENT` desde `@angular/common`): se actualizan solo los que `ng update` o el compilador avisen.
- **Seguridad**: se mide `npm audit` antes y después. No se promete cero: Karma 6.4.4 sigue dependiendo de `glob` 7 y `rimraf` 3.

Sin cambio visual y sin texto nuevo: no hay claves de i18n nuevas.

## Excepciones a las reglas habituales (a aprobar)

Este change **sí actualiza dependencias** (`package.json` y `package-lock.json`: es su objeto) y **puede tocar `angular.json`, `tsconfig*.json` y `eslint.config.js`** únicamente si `ng update` o TypeScript 6 lo exigen. Cada cambio de esos ficheros se justifica en `design.md` y se lista en la PR. **No** toca `.gitignore` (queda la línea redundante de `package-lock.json`), ni Supabase.

## Non-goals

- Migrar el runner de tests a Vitest (Angular 22 lo admite con `@angular/build:unit-test`): es un change aparte y el único que limpiaría de verdad la cadena `glob`/`rimraf` de Karma.
- Retirar claves de i18n: 0 están inequívocamente muertas y 215 son dudosas por composición dinámica.
- Cambiar Tailwind, Transloco, Supabase o Playwright salvo que una peer dependency lo exija.
- TypeScript 7, rediseños, cambios de comportamiento o de texto.

## Decisiones pendientes

- **Aprobar las excepciones de arriba** (usuario).
- **Confirmar que Vitest queda fuera** (usuario). Recomendación: fuera.

## Capabilities

### New Capabilities
- `build-toolchain`: el runtime que exige el proyecto está declarado, todo `@angular/*` comparte major, no hay dependencias sin uso, y compilar, probar y renderizar en servidor siguen funcionando con las mismas garantías.

### Modified Capabilities
- `ui-primitives`: se retira el requisito del modal (el componente desaparece) y se ajusta el requisito de textos fijos, que citaba el cierre del modal como ejemplo.

## Impact

`package.json`, `package-lock.json`, posiblemente `angular.json`, `tsconfig*.json` y `eslint.config.js`; `karma.config.js`; `src/app/app.config.ts`; `src/app/shared/components/ui/modal/` (borrado); `src/app/shared/consts/numbers/numbers.const.ts`; `public/icons/`; `docs/SPEC.md`; ficheros que importan `DOCUMENT` si la migración lo mueve; `openspec/specs/ui-primitives/spec.md` (Purpose) y `openspec/ROADMAP.md`. Despliegue: Vercel usa Node `24.x`; el parche debe cumplir `^24.15.0`, lo comprobará el build de la vista previa de la PR.
