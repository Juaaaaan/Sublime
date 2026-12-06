# Proposal

## Why

Nadie había revisado la web en móvil (D9). La auditoría del 2026-12-05 sobre `develop` mide: a 320 px el botón de menú queda medio fuera de la pantalla; a 768 px el botón de la cesta queda fuera; la barra solo cabe limpia desde 1148 px (es) y 1060 px (en); en apaisado bajo no se llega a los últimos enlaces del menú; el mosaico de la portada corta sus textos; los márgenes móviles son 32, 24 o 16 px según la página; y hay controles de 22 a 28 px de alto.

## What Changes

- **Cabecera**: barra de escritorio desde 1280 px; por debajo, menú hamburguesa. Marca compacta en pantallas estrechas y selector de idioma dentro del menú por debajo de 640 px.
- **Menú móvil**: se recorre entero aunque la pantalla sea baja; se cierra con Esc, al pulsar fuera, al navegar, al salir el foco y al pasar a escritorio; bloquea el desplazamiento de la página.
- **Enlaces**: «Joyería» y «Talleres» entran en el menú (y siguen en el pie); la barra de escritorio queda con 7 (decisión del usuario, 2026-12-05).
- **Nombre**: `/cuidados` se llama «Cuidados y tiempos» / «Care & times» en cabecera, menú y pie.
- **Letra de la barra**: 12 px si los 7 enlaces caben en una línea a 1280; si no, se quedan en 10 y se informa.
- **Márgenes**: 16 px por debajo de 768 en cabecera, pie y todas las páginas (DESIGN.md).
- **Controles**: 44 px de zona pulsable en enlaces del pie y del menú, chips accionables, enlaces sueltos de la portada y «Retirar» del panel de la cesta.
- **Maquetas rotas o apretadas**: mosaico de la portada, formulario de talleres a 320, garantías y destacados de cuidados, llamada de `/personaliza` en dos líneas, fotos demasiado altas o estrechas en tableta, titulares de 48 px en móvil.

Diseño: no hay frames móviles (Figma ni Stitch). Fuente: `docs/DESIGN.md` y la auditoría.

## Non-goals

- Cambiar el diseño de escritorio a 1280 o más, salvo la letra de la barra y la etiqueta de cuidados.
- Rejilla literal de 4 columnas; modal (sin uso); tamaños `sm` de botón y fila de radio sin consumidores táctiles.
- Rendimiento, SEO y accesibilidad general (change 16): paquete inicial, `@angular/animations`.
- Texto del pie, fotos reales, datos de la política.

## Decisiones pendientes

Ninguna bloqueante. D10 queda resuelta: `/joyeria` y `/talleres` en menú móvil y pie.

## Capabilities

### New Capabilities
- `responsive-layout`: lo que toda página cumple en pantallas estrechas.

### Modified Capabilities
- `site-navigation`: umbral de la barra, comportamiento del menú, enlaces del menú y nombre de cuidados.
- `care-page`: banda de valores en 3 columnas desde `lg`.
- `tote-bags-page`: 2 columnas de `md` a `lg`.

## Impact

`navbar`, `footer`, `layout`, `language-switcher`, `chip`, `cart-drawer`, plantillas de `features/*`, `navbar.const.ts`, `public/i18n/{es,en}.json`, `src/tailwind.css` si hace falta un token, specs unitarias y e2e que fijan medidas antiguas, `openspec/ROADMAP.md`. Sin dependencias ni datos.
