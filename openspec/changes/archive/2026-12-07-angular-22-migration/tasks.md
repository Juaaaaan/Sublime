# Tasks

## 1. Retirar lo que no se usa (antes de migrar)

- [x] 1.1 Reconfirmar la línea base con comandos y anotarla en `design.md`: `npm run test:coverage`, `npm run build` (paquete inicial), `npm run test:ssr`, `npm audit --json` (resumen por severidad) y el recuento de e2e. Verificar que las cifras coinciden con la tabla de «Línea base» o corregirla.
- [x] 1.2 Borrar `src/app/shared/components/ui/modal/` (componente, plantilla, estilos y spec) y quitar sus citas de `docs/SPEC.md`. Verificar con `grep -rn "app-modal\|ui/modal" src docs e2e` (vacío) y `npm test` en verde.
- [x] 1.3 `npm uninstall @angular/animations @angular/cdk`. Verificar que `grep -rn "@angular/animations\|@angular/cdk" src e2e scripts *.json *.js *.ts` no devuelve imports, que `npm run build` pasa y que el paquete inicial no sube de 444,84 kB.
- [x] 1.4 Borrar `DEFAULT_LIMIT` de `numbers.const.ts`, `public/icons/rc-wind.png`, `public/icons/rc-paintbrush.png` (y `public/icons/` si queda vacío) y el launcher `ChromeHeadlessNoSandbox` de `karma.config.js`. Verificar con `grep` (0 referencias) y `npm test` y `npm run build` en verde.
- [x] 1.5 En `app.config.ts`, sustituir `APP_INITIALIZER` por `provideAppInitializer` para la detección de idioma y el provider `'APP_INIT'` por `provideAppInitializer(() => registerLocaleData(localeEs))`, conservando el orden. Escribir antes un test unitario que compruebe que el locale `es` queda registrado y que la detección de idioma se ejecuta al arrancar; verificar con `npx ng test --include='**/app.config*.spec.ts'`, `e2e/language.spec.ts` y que `grep APP_INITIALIZER src` solo devuelve comentarios.
- [x] 1.6 Retirar «modal» del Purpose de `openspec/specs/ui-primitives/spec.md` (línea 4). Verificar con `openspec validate --specs --strict`.
- [x] 1.7 Cierre de la sección: `npm run lint`, `npm run lint:tokens`, `npm run test:coverage`, `npm run build`, `npm run test:ssr` y `npx playwright test --grep-invert @dev` en verde; un commit con la línea base y el paquete inicial medido.

## 2. Migrar a Angular 22 y TypeScript 6

- [x] 2.1 Con `git status` limpio, ejecutar `npx ng update @angular/core@22 @angular/cli@22` y registrar en el commit cada migración que reporte. Leer la guía oficial de actualización de la versión 22 y anotar en `design.md` lo que afecte al proyecto. Verificar con `npx ng version` (todos los `@angular/*` en 22) y que no queda ningún `@angular/*` en 21.
- [x] 2.2 Fijar TypeScript en `6.0.3` (y `typescript-eslint` en 8.74.0 si la peer lo pide) y compilar. Corregir primero el código y relajar `tsconfig` solo si no hay alternativa, anotando cada cambio de configuración en la tabla de `design.md`. Verificar con `npx tsc -p tsconfig.app.json --noEmit` y `npx tsc -p tsconfig.spec.json --noEmit` sin errores.
- [x] 2.3 Alinear el resto de herramientas: `@types/node` con Node 24, `karma` 6.4.4 y `jasmine-core` en la última versión compatible con `karma-jasmine` (comprobar las peers antes de subir de major). Verificar con `npm ls` sin `invalid` ni `ERESOLVE` y `npm test` en verde.
- [x] 2.4 Volver a fijar sin `^` las versiones de `@angular/*` y TypeScript que `ng update` haya dejado con rango. Verificar con `grep '"@angular/' package.json` (versiones exactas) y `npm ci` limpio en un directorio temporal o con `npm ls`.
- [x] 2.5 Arreglar lo que rompan las migraciones o la 22 en código, specs y e2e sin tocar el comportamiento. Verificar con `npm run lint`, `npm run lint:tokens`, `npm run test:coverage`, `npm run build` (sin aviso de presupuesto), `npm run test:ssr` y `npx playwright test --grep-invert @dev` en verde.
- [x] 2.6 Registrar `npm audit` después de la migración junto a la línea base y compararlas en `design.md`. Verificar que críticas y altas no aumentan; las que queden se anotan con su causa.
- [x] 2.7 Cierre de la sección: un commit con la tabla de cambios de configuración completa y las cifras de paquete inicial y auditoría.

## 3. Obsoletos, runtime declarado y guardia

- [x] 3.1 Recoger los avisos de obsolescencia que emitan `ng build`, `ng test` y el lint tras la migración y corregir los que tengan un sustituto directo (por ejemplo `DOCUMENT` desde `@angular/common`, si la 22 lo señala). Verificar con las mismas órdenes, sin avisos nuevos, y listar en `design.md` los que se dejan y por qué.
- [x] 3.2 Añadir `engines.node` a `package.json` con `^22.22.3 || ^24.15.0 || >=26`. Verificar con `node -e "console.log(require('./package.json').engines)"` y `npm install --dry-run` sin avisos de `EBADENGINE`.
- [x] 3.3 Escribir `e2e/toolchain.spec.ts` (Playwright en Node, sin navegador): mismo major en `@angular/*`, `engines.node` presente, `typescript` dentro de la peer de `@angular/compiler-cli`, y ausencia de `@angular/animations` y `@angular/cdk` en `package.json` y en los imports de `src/`. Verificar en rojo con una mutación (añadir un `import '@angular/cdk/a11y'` en un fichero temporal, o bajar `engines`) y en verde al restaurarla; `npx playwright test e2e/toolchain.spec.ts` pasa.
- [x] 3.4 Cierre de la sección: lint, tests y build en verde y un commit.

## 4. Verificación y cierre

- [x] 4.1 Batería completa sobre el árbol final: `test:coverage` (≥ 80 % por fichero tocado), `lint`, `lint:tokens`, `build` (paquete inicial ≤ 500 kB y comparado con 444,84 kB), `test:ssr`, `test:e2e` completo, `build:dev` y `test:e2e:hydration`; dejar `dist/` con el build de producción. Anotar cada cifra.
- [x] 4.2 Actualizar `openspec/ROADMAP.md` (fila 17 como hecha con fecha y cifras, hallazgos abiertos sobre Vitest y la cadena `glob`/`rimraf`, la comprobación del Node de Vercel en la vista previa) y retirar las notas que ya no apliquen.
