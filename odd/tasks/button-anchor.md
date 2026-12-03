# Refactor: modo ancla del botón

## Objetivo
Que un enlace pueda tener el aspecto de `app-button` sin copiar sus clases, **sin cambio visual**.

## Problema
`app-button` solo renderiza `<button>`. Las clases del CTA-ancla están copiadas en `hero.const.ts`, `workshop.const.ts`, `jewelry-cta.const.ts` y `stock-cta.const.ts` (y quizá en alguna plantilla).

## Alcance
- Directiva `a[appButton]` en `src/app/shared/components/ui/button/`, con `variant`, `size` y `fullWidth`, que aplica las mismas clases que el componente (una sola fuente de verdad). Funciona con `href` y con `routerLink`, y no toca `target` ni `rel`.
- Variante invertida para fondos Deep Moss si alguna copia la necesita (ancla ivory de `/joyeria`).
- Migrar las anclas copiadas y borrar las constantes que queden sin uso.
- Corregir de paso la cabecera «PROPOSAL, NOT APPLIED» de `supabase/migrations/20261203100000_revoke_remaining_privileges.sql` (aplicado por el usuario el 2026-12-03) y la nota del 2026-12-03 en `openspec/ROADMAP.md` (SQL 4 aplicado).
- Fuera de alcance: carrito, cambios de diseño, claves i18n.

## Restricciones
Reglas del repo (sin `@HostBinding`, bindings en `host`, `input()`, sin hex ni valores arbitrarios). Con hidratación: `[class]` solo si depende de entradas estáticas; las clases propias de cada sitio deben seguir aplicándose. No tocar `angular.json`, `tsconfig*`, `eslint.config.*`, `.gitignore`, `package.json`. Sin Supabase por MCP. Nunca `--no-verify`.

## Tareas
- [x] 1. Directiva y spec (clases por variante y tamaño idénticas a `app-button`, `routerLink` y `href`, clases estáticas del anfitrión conservadas). Verificación: spec en verde, 100 % del fichero.
- [x] 2. Migrar las anclas de portada, `/joyeria` y `/stock`; borrar constantes sin uso. Verificación: specs y e2e de medidas en verde sin editar medidas.
- [x] 3. Notas del SQL 4. Verificación: diff.
- [x] 4. Pasada final: lint, lint:tokens, test:coverage, build, test:ssr, test:e2e; medir en navegador que cada ancla migrada tiene la misma caja y estilos calculados que en `develop` a 1440 y 390; `graphify update .`.

## Verificación / progreso
- Tarea 1: specs de `ui/button/` 43/43, 100 % de sentencias, ramas, funciones y líneas. Fuente única en `button.const.ts` (`buttonClasses`); variantes explícitas `inverse`, `primary-ivory`, `secondary-moss` y tamaños `narrow`, `frame` para las copias que difieren.
- Tarea 2: siete anclas migradas (dos del hero, dos de «En el taller», tarjeta y banda de `/joyeria`, banda de `/stock`); borrados `jewelry-cta.const.ts`, `stock-cta.const.ts` y `HERO_CTA_*`. Specs de home, joyería, stock y botón 256/256; lint, lint:tokens y build en verde; e2e de medidas (`layout`, `jewelry-layout`, `stock-layout`, `workshops-layout`) 36/36 sin editar medidas.
- Tarea 3: diff revisado; solo cambian la cabecera de la migración (comentario, el SQL no se toca) y la nota del 2026-12-03 del roadmap. La aplicación del SQL 4 la declara el usuario; no se ha comprobado contra Supabase.
- Tarea 4: lint y lint:tokens en verde; test:coverage 1107/1107 (`button.const.ts`, `button.ts`, `button-link.ts`, `hero.ts`, `workshop.ts`, `jewelry-card.ts`, `stock.ts` al 100 %; `jewelry.ts` 100 % de líneas y 90 % de ramas); build en verde con el aviso de presupuesto inicial (526 kB de 500 kB) que `develop` ya da; test:ssr en verde; test:e2e 142/142 (incluye el fallo esperado de contraste de la portada a 390); hidratación 2/2 con build:dev, restaurado después el build de producción.
- Medición en navegador frente a un build de `develop` (puerto 4700, `rest/v1` interceptado): 9 anclas, `/`, `/joyeria` y `/stock`, 1440 y 390, es y en, en reposo, hover y foco de teclado (108 estados). Caja, atributos y capturas de cada ancla idénticos; todos los estilos calculados iguales salvo `row-gap`/`column-gap`, que pasa de `normal` a `8px` en hero, «En el taller» y las bandas de `/joyeria` y `/stock` (un solo hijo en flujo: sin efecto).
- Pendiente fuera de alcance: las filas del roadmap que aún dicen que `app-button` no sabe ser un enlace.

## Siguiente paso
Push y PR hacia `develop` (los hace el usuario).
