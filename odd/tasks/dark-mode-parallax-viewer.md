# Modo oscuro, parallax de portada y visor de producto

## Objetivo
Modo oscuro automático con conmutador en la cabecera, parallax suave en la foto de la portada y un
visor de detalle para ver mejor cada pieza. Aprobado por el usuario el 2026-12-23.

## Problema
El sitio solo tiene tema claro, la portada es estática y las piezas solo se ven en la tarjeta.

## Alcance
Dentro: las tres mejoras, textos es/en, política de privacidad (clave nueva en localStorage).
Fuera: giro 360° con fotos, modelos 3D, ruta de detalle.

## Restricciones
SSR con prerender, zoneless, sin dependencias nuevas, `prefers-reduced-motion`, WCAG AA.

## Tareas
- [x] 1. Modo oscuro — sigue al sistema, el icono a la izquierda de ES/EN lo cambia y se recuerda,
  sin fogonazo al cargar, contraste AA calculado en las 13 rutas.
- [x] 2. Parallax — la foto de la portada se mueve dentro de su marco; quieta con movimiento reducido.
- [x] 3. Visor — desde joyería y stock: foto grande, galería, zoom, inclinación al mover el ratón,
  teclado y foco correctos; no entra en el paquete inicial.

- [x] 4. Relato con scroll en «En el taller» — foto fija que cambia con cuatro frases; rejilla
  con movimiento reducido o sin JavaScript. Aprobado el 2026-12-23.
- [x] 5. Ajustes del usuario: la foto gira siguiendo al ratón (tarjeta y visor) y parallax mucho
  más marcado.

- [x] 6. Retirar el visor y el giro con el raton (pedido del usuario, 2026-12-23): las tarjetas vuelven
  a como estaban; las tareas 3 y 5 quedan sin efecto salvo el parallax.

## Evidencia
- 1: 1457 unitarios (99,86 % líneas), lint, lint:tokens, `e2e/dark-mode.spec.ts` 14/14, capturas revisadas.
- 2: `e2e/hero-parallax.spec.ts` 2/2 (se mueve; quieta con movimiento reducido).
- 3: visor en `app-product-viewer`, chunk diferido de 7,3 kB; 1465 unitarios (99,87 % líneas), 473 e2e, hidratación 11/11, SSR; capturas en 1280 y 360.

## Siguiente paso
PR a `develop` (la abre el usuario). Pendiente: prueba en móvil real y fotos reales de las piezas.
