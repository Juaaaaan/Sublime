# Tasks

## 1. Tokens e idioma por defecto

- [x] 1.1 Añadir a `@theme` en `src/tailwind.css`: `--spacing-header` (5rem = 80px, altura del nodo `3:329`) y `--shadow-raised` (`0 1px 8px rgba(44,53,40,0.04)`, la sombra del nodo, que no es `shadow-ambient`). Verificación: `h-header`, `pt-header` y `shadow-raised` emiten CSS en el build, y `npm run lint:tokens` pasa.
- [x] 1.2 Sustituir el `h-20` de `navbar.html:4` y el `pt-20` de `layout.html:2` por el token, para que el alto de la cabecera deje de estar escrito dos veces. Verificación: `grep -rn "pt-20\|h-20" src/app/shared/components/layout/` no devuelve nada.
- [x] 1.3 `defaultLang` a `es` en `app.config.ts:35` **y** en `consts/translations/transloco.const.ts:9`. Ojo: si solo se cambia uno, la aplicación y sus tests arrancan en idiomas distintos. Verificación: los dos ficheros dicen `es`, y `footer.spec.ts:53-59` —que hoy afirma textos en inglés porque ese es el defecto de los tests— se reescribe en consecuencia y pasa.

## 2. Preferencia de idioma

- [x] 2.1 En `LangDetectorService`, implementar la precedencia **preferencia guardada → navegador o `accept-language` → `es`**, leyendo de `localStorage` tras `isPlatformBrowser` y dentro de `try/catch` (en modo privado leer puede lanzar; si falla, se cae a la detección actual). Verificación: tests de las tres ramas, incluido el caso en que el almacenamiento lanza.
- [x] 2.2 Guardar la elección al cambiar de idioma, con la misma guarda de plataforma. Verificación: un test afirma que tras elegir idioma el valor queda guardado, y que en plataforma servidor no se toca el almacenamiento.
- [x] 2.3 Comprobar SSR: `npm run build` prerenderiza las 5 rutas sin error y `npm run test:ssr` sigue en verde. Es la primera vez que se puede comprobar de verdad, gracias al change `ssr-allowed-hosts`. Verificación: salida de los dos comandos.

## 3. Selector de idioma

- [x] 3.1 Crear el componente del selector reutilizando `app-chip` en modo interactivo: dos controles `ES`/`EN`, el activo distinguido y expuesto con `aria-pressed`, etiquetas accesibles por Transloco. No está en el Figma: se diseña con los tokens existentes, en la línea tipográfica de los enlaces (12px, `tracking-eyebrow`). Verificación: su spec cubre elegir idioma, que el activo se expone, y que el texto no está escrito a mano; ≥80% de cobertura del fichero.
- [x] 3.2 Cubrir que al elegir idioma cambia el contenido traducido sin recargar, y que la elección sobrevive a una recarga simulada (segundo arranque del servicio). Verificación: ambos casos en verde.

## 4. Cabecera

- [x] 4.1 Cambiar el modelo `NavLink` (`nav.model.ts`): `label` pasa a `labelKey`, para que el texto salga de i18n. Actualizar `LINKS_NAVBAR` con las secciones **que tienen página**: Home, Colecciones, Cuidados y Tiempos, Stock, Contacto. **Quitar `/personaliza`**, que hoy redirige a la portada; vuelve en el change 8. Verificación: `navbar.spec.ts` afirma que cada enlace de la constante resuelve a una ruta declarada en `app.routes.ts`.
- [x] 4.2 Reestilar la cabecera según el nodo `3:329`: logo de dos líneas (`SUBLIME CRAFT ART` 24px SemiBold `tracking-h2` + `ESTUDIO BOTÁNICO` 12px ExtraBold `tracking-eyebrow text-secondary`), enlaces 12px ExtraBold `tracking-eyebrow` en `text-on-surface-variant`, y el fondo con el token `bg-navbar/80` + `backdrop-blur-[12px]` + `shadow-raised` (ver D-7: el color lo manda el sistema, la forma Figma). Verificación: comparación de clases contra el nodo y captura revisada.
- [x] 4.3 Traducir toda la cabecera: etiquetas de enlace por `labelKey`, y los `aria-label` «Carrito de compra» y «Abrir menú» (`navbar.html:26,48`), hoy literales en español. Sustituir las 4 claves `nav.*` muertas (`shop`, `about`, `contact`, `cart`) por las de las secciones reales, en `es.json` y `en.json`. Verificación: `grep` de cadenas de UI en `navbar.html` no devuelve nada, y un test cambia de idioma y comprueba que las etiquetas cambian.
- [x] 4.4 Marcar la sección activa de forma accesible, con `aria-current="page"` además del subrayado, y que la portada **no** se marque activa en subpáginas (hoy `routerLinkActiveOptions` usa `exact: false` para todos). Verificación: tests de ambos casos.
- [x] 4.5 Contador de carrito con `app-badge` alimentado por `CartService.itemCount`, que existe y hoy no consume nadie. Con el carrito vacío no se renderiza. La cuenta va **dentro de la etiqueta accesible** del botón del carrito, para que no se lea un número suelto. Verificación: tests de carrito vacío, con piezas, y que el número sigue al carrito al añadir y quitar.
- [x] 4.6 Menú pequeño accesible: `aria-expanded`, `aria-controls` apuntando al panel, y `aria-label` que cambie entre abrir y cerrar. Hoy no tiene ninguno de los tres. Verificación: tests de los tres atributos en ambos estados, y que seguir un enlace lo pliega.

## 5. Pie

- [x] 5.1 Reestructurar el pie según el nodo `3:285`: rejilla de 12 columnas 5/4/3 sobre `bg-surface-container-low`, `py-xl`, con manifiesto de marca, «Colecciones & Servicios» y «Conexión» con `@sublimecraftart`. Solo enlaces a páginas existentes. Verificación: comparación de clases contra el nodo y captura revisada.
- [x] 5.2 Quitar `standalone: true` de `footer.ts:8` y añadir `ChangeDetectionStrategy.OnPush`, las dos deudas que el roadmap asigna a este change. Verificación: el componente declara `OnPush` y `grep -rn "standalone: true" src/` solo devuelve lo que no sea de este change.
- [x] 5.3 Fila inferior con el copyright y el aviso de derechos, usando `footer.rights`, que existía en los dos ficheros y **no usaba nadie**. Año calculado, no el «© 2024» fijo del nodo. **Corrección de esta tarea tras la revisión de QA**: pedía que «las tres claves aparezcan en el DOM», y eso era incompatible con el requisito «A section not yet built is absent». `footer.privacy` y `footer.terms` apuntan a la política de envíos, que es el change 14: **siguen sin usarse a propósito** y `footer.spec.ts` afirma que sus textos no están en el DOM. La tarea estaba mal redactada, no el código. Verificación: el pie renderiza el año actual y `footer.rights`.
- [x] 5.4 Claves del pie en `es.json` y `en.json`, **las dos lenguas completas**. Durante la implementación el inglés del manifiesto, de `footer.studio`, de los títulos de columna y del texto de Conexión llevó el español como provisional, marcado en el propio fichero; el usuario pidió cerrarlas, así que están traducidas. Verificación: 115 claves en cada fichero, cero asimetrías en ningún sentido, y ningún valor largo idéntico entre los dos — es decir, nada sin traducir.

## 6. Rutas y títulos

- [ ] 6.1 Añadir `title` a las 5 rutas de `app.routes.ts`, resuelto desde las mismas claves de i18n que usa el menú, para no duplicar textos y para que el título siga al idioma. Verificación: un test comprueba que navegar cambia el título del documento y que cambia con el idioma.

## 7. Verificación de integración

- [x] 7.1 Recorrido completo, **comprobado en navegador** con la suite del change `e2e-playwright`. Las 5 rutas cargan sin errores de consola; el enlace activo es el correcto en cada una (verificado además en el prerender: `/` y `/contacto` marcan exactamente uno); el idioma elegido **sobrevive a una recarga real** (`page.reload()`), no solo a un reinicio del servicio; y el contador del carrito sigue al carrito. Verificación: `npm run test:e2e` → 13 passed.
- [x] 7.2 Accesibilidad de la navegación, **comprobada en navegador**. Recorrido con teclado: se alcanzan el logo, los 5 enlaces de la cabecera, los 2 controles de idioma, el carrito y los 5 enlaces del pie, en orden coherente con el visual; el control enfocado dibuja contorno (`outline-style` distinto de `none`, ancho > 0), es decir cambia la forma y no solo el color. Contraste del pie **calculado** sobre `#f3f5eb`: cuerpo y enlaces 8,48:1, línea de estudio 5,84:1, títulos 11,58:1, anillo de foco 15,22:1. **Dos fallos encontrados aquí y ya corregidos** (commit `0bff868`): el selector de idioma renderizaba a 1,03:1 por acumulación de clases en la hidratación, y faltaba el landmark de banner.
- [x] 7.3 Puerta final: `npm run lint` verde; `npm run lint:tokens` `ok (95 ficheros, 122 tokens)`; `npm run test:coverage` **455 SUCCESS** (eran 451 antes de los commits de i18n) sin violación de umbral por fichero; `npm run build` 5 rutas prerenderizadas; `npm run test:ssr` verde. Con la rama de `e2e-playwright` rebasada encima, `npm run test:e2e` da 13 passed.
