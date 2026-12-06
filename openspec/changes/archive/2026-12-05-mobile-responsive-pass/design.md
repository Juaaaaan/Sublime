# Design

## Context

Ver `proposal.md`. Auditoría medida sobre el build de `develop`; `documentElement.scrollWidth` no detecta el fallo de la cabecera (es fija y recorta): las pruebas deben medir cajas de los controles.

## Goals / Non-Goals

**Goals:** arreglar lo medido con clases y tokens existentes.
**Non-Goals:** componentes base nuevos; rediseño de escritorio.

## Decisions

1. **Umbral `xl`** para la barra. A 1148 px ya cabe en español, pero `xl` es el token y deja margen. Alternativa `lg`: se parte (medido).
2. **Marca compacta** por debajo de `sm`: sin lema, marca en una o dos líneas dentro de los 80 px. Selector de idioma en el menú por debajo de `sm`; entre `sm` y `xl` sigue en la fila.
3. **Menú**: panel con desplazamiento propio limitado a la altura de la ventana menos la cabecera (sin valores arbitrarios: columna flex con `max-h-dvh` y `min-h-0 overflow-y-auto`, o un token en `@theme`); bloqueo de scroll del documento; cierre por Esc, clic fuera, `NavigationEnd`, `focusout` de la cabecera y `matchMedia('(min-width: 1280px)')`. Todo acceso al navegador protegido para SSR. Sin `@HostListener`: objeto `host`.
4. **Enlaces del menú**: constante propia que extiende `LINKS_NAVBAR` con `/joyeria` y `/talleres` antes de `/contacto`. La barra no cambia (se mantiene el requisito de 7 enlaces de `tote-bags-page`).
5. **Barra a 12 px**: `text-label-sm` si a 1280 en es y en los 7 enlaces caben en una línea con 16 px hasta el selector (ajustando `gap` o `tracking`); si no, se queda `text-label-xs`.
6. **Márgenes**: `px-sm md:px-margin-safe` en cabecera, pie y contenedores; `/cuidados` y `/envios-y-devoluciones` ya dan 16 por debajo de `sm` y pasan a 16 hasta `md`. Las pruebas que fijan 32 o 24 en móvil se actualizan.
7. **Zonas de 44 px**: enlaces con `inline-flex min-h-11 items-center`; chips accionables amplían la zona con un pseudoelemento sin cambiar los 24 px ni solaparse.
8. **Maquetas**: mosaico con altura mínima que crece con el contenido por debajo de `lg` (de `md` a `lg` la tarjeta sin foto mide solo lo que su texto, sin 16/10 ni estirarse hasta la de foto); talleres reduce relleno anidado por debajo de `md`; garantías y destacados de cuidados en 3 columnas desde `lg`; `/personaliza` CTA en una línea a 390 (tamaño nuevo `narrow-to-lg`; a 320 son dos líneas); fotos del hero y de `/personaliza` con altura limitada en tableta; tote bags 2 columnas hasta `lg`; `h1` `text-h2 md:text-h1` en portada y tote bags, `h2` de portada `text-h2-mobile md:text-h1`.

9. **Capa bajo el menú** (ronda 1): elemento `aria-hidden`, fuera de `<header>`, que cubre la ventana por debajo de la cabecera mientras el menú está abierto, la oscurece con `bg-on-surface/30` y consume la pulsación; cierra con `click`, no con `pointerdown`, para que no caiga sobre el contenido.
10. **Mosaico con foto por debajo de `lg`** (ronda 1): sustituye al velo bajo el texto de la primera implementación; foto limpia en `aspect-4/3` arriba y texto debajo sobre `bg-deep-moss`. Titular de tarjeta `text-h3 md:text-h2`.

## Risks / Trade-offs

- [Muchas pruebas fijan medidas antiguas] → se actualizan a la medida nueva, nunca se borran; quitar el `test.fail` del contraste a 390.
- [Entre 1280 y 1535 la barra a 12 px queda justa] → medición obligatoria; si no cabe, se mantiene 10 px.
- [Sin dispositivo real ni iOS Safari] → queda como comprobación manual del usuario.
