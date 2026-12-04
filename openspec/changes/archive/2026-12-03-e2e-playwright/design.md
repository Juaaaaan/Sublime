# Design

## Context

Motivación en `proposal.md` → *Why*. Restricciones reales:

- **Disco**: quedan ~1,4 GB libres. `npx playwright install` sin argumentos descarga Chromium, Firefox y WebKit: entre 500 MB y 1 GB.
- Hay un **Chrome del sistema** en `/Applications/Google Chrome.app`.
- `ship-change.md` prohíbe actualizar dependencias; añadir una es un cambio notable, y por eso esto es un change propio con su propia PR.
- Los avisos de hidratación de Angular **solo existen en modo desarrollo**: `npm run build` es producción y los elimina. Comprobarlos sobre el artefacto de producción daría un falso verde, que es justo lo que se intenta evitar.
- `npm run serve:ssr:Sublime` ya sirve el render de servidor de verdad desde el change `ssr-allowed-hosts`; antes devolvía el cascarón de cliente y cualquier prueba de navegador habría medido una aplicación que se montaba entera en cliente.

## Goals / Non-Goals

**Goals:**

- Poder comprobar en un navegador lo que hoy no se puede: consola, hidratación, teclado, persistencia y aspecto.
- Que la prueba corra contra **lo que realmente se sirve** (el servidor SSR construido), no contra el servidor de desarrollo.
- Que añadir una comprobación nueva en los changes 15 y 16 sea escribir un caso, no montar infraestructura.

**Non-Goals:**

- No se persigue cobertura multi-navegador hoy (disco).
- No se automatiza la comparación con Figma: las capturas son para mirarlas.
- No se monta CI.

## Decisions

### D-1. `channel: 'chrome'` en lugar de descargar navegadores

Playwright puede usar un Chrome ya instalado. Ahorra entre 500 MB y 1 GB en una máquina que tiene 1,4 GB libres, y evita que la instalación falle a mitad como ya le pasó al build de desarrollo.

Lo que se pierde, dicho claramente: la versión del navegador es la que tenga la máquina, no una fijada por el proyecto, así que dos personas pueden obtener resultados distintos. Para comprobaciones de consola, teclado y persistencia es irrelevante; para una futura comparación de capturas píxel a píxel **no lo sería**, y ese es el momento de pasar a un Chromium fijado.

*Alternativa descartada:* `npx playwright install chromium` (~150-200 MB). Más reproducible, pero dejaría el disco por debajo de 1,2 GB con un build de Angular por delante.

### D-2. Las pruebas corren contra el servidor SSR construido

`playwright.config.ts` levanta `npm run serve:ssr:Sublime` como `webServer`. Dos motivos:

1. Es lo que se despliega. `ng serve` no prerenderiza, así que no vería ni la hidratación ni el contenido servido.
2. El change `ssr-allowed-hosts` dejó ese servidor funcionando y con una guardia (`test:ssr`) que comprueba que sirve el render real. Apoyarse en él mantiene una sola definición de «la aplicación en marcha».

Consecuencia operativa: `test:e2e` necesita `npm run build` antes, igual que `test:ssr`. Queda escrito en el script y en `CLAUDE.md`.

### D-3. La hidratación se comprueba sobre un build de desarrollo

Los avisos NG0500 y NG0505 no existen en producción. Comprobar la hidratación contra el build de producción daría siempre verde sin significar nada — el mismo patrón que los tests que pasaban sobre clases sin CSS.

Por eso la comprobación de consola usa un artefacto de desarrollo (`ng build --configuration development`), servido igual. El resto de pruebas —teclado, idioma, capturas— van contra producción, que es lo que se despliega.

Si el build de desarrollo no cabe en disco, la prueba **falla con un mensaje explícito** en lugar de saltarse en silencio: una comprobación que se omite sola es peor que no tenerla, porque deja creer que pasó.

### D-4. Las pruebas no arreglan nada

Si aparecen avisos de hidratación o fallos de teclado, se anotan y se reparten. Mezclar la herramienta con los arreglos haría la PR irrevisable, y además los arreglos pertenecen a los changes de cada página.

## Risks / Trade-offs

- **Depender del Chrome de la máquina** (D-1) → aceptado y documentado; el día que haga falta reproducibilidad, se fija Chromium.
- **`test:e2e` necesita un build previo** → mismo trade-off que `test:ssr`, ya conocido en el proyecto; no entra en el pre-commit por el mismo motivo.
- **El disco sigue justo** → la instalación no descarga navegadores, pero el build de desarrollo de D-3 sí ocupa. Si falla, la prueba lo dice.
- **Pruebas de navegador inestables** si se abusa de esperas por tiempo → se usan las esperas por condición de Playwright, nunca `sleep`.

## Migration Plan

Sin migración: solo herramienta.

- **Verificación**: `npm run test:e2e` en verde, y los informes de las tres comprobaciones pendientes adjuntos al cierre.
- **Rollback**: revertir el commit; desaparecen la dependencia y la carpeta `e2e/`.

## Open Questions

- Cobertura en Safari, cuando haya disco.
