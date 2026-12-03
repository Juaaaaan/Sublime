# Tasks

## 1. Datos y servicios
- [ ] 1.1 `shared/consts/shipping/`: tarifa, umbral, municipios y `formatEuro`; Cuidados los importa y pinta los municipios (es/en). Verificación: specs de Cuidados en verde.
- [ ] 1.2 `ShippingService` y modelo: `mainland`/`hand`, 3,99 € y gratis desde 45 € (límites 44,99 y 45). Verificación: spec.
- [ ] 1.3 `CartService`: máximo por línea, vaciar, persistencia segura en SSR, descarte de datos corruptos. Verificación: spec.
- [ ] 1.4 Revalidación contra el catálogo (precio, máximo, retirada, fallo de lectura). Verificación: spec sin red.

## 2. Página /carrito
- [ ] 2.1 Ruta diferida, SEO es/en, estados cargando/vacía/con líneas. Verificación: spec y build.
- [ ] 2.2 Líneas con cantidad, límites, retirar, vaciar y anuncios. Verificación: spec.
- [ ] 2.3 Aviso de envío gratis, elección de modalidad y resumen. Verificación: spec en ambos idiomas.
- [ ] 2.4 `cart-message` y vista previa; enlace de WhatsApp. Verificación: spec (tildes, símbolos, longitud).
- [ ] 2.5 Proceso, métodos de abono, regla de devoluciones. Verificación: spec; ninguna afirmación de las excluidas.

## 3. Entradas a la cesta
- [ ] 3.1 `ProductCard` con acción opcional y `/stock` añadiendo con máximo por unidades. Verificación: specs.
- [ ] 3.2 `JewelryCard` y `/joyeria`: añadir además de WhatsApp. Verificación: specs.
- [ ] 3.3 Panel: sin selector de envío, enlace a `/carrito`, diálogo, foco y Escape. Verificación: spec.

## 4. Limpieza y cierre
- [ ] 4.1 Retirar `stripePublicKey`; claves i18n que queden sin uso. Verificación: `git grep -i stripe -- src` vacío, paridad es/en.
- [ ] 4.2 `check-ssr` con `/carrito`; e2e del recorrido (añadir, recargar, cambiar envío, enlace interceptado, teclado, 390 px sin desbordamiento) e hidratación. Verificación: ejecución.
- [ ] 4.3 Roadmap: D4 y D7, tabla de texto nuevo, deuda del aviso de contacto (ya resuelta). Verificación: diff.
- [ ] 4.4 Pasada final: `test:coverage` (≥80 % por fichero tocado), `lint`, `lint:tokens`, `build`, `test:ssr`, `test:e2e`. 
- [ ] 4.5 Prueba manual del usuario: enviar un pedido real por WhatsApp con tres líneas.
