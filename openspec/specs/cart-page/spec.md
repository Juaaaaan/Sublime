# cart-page Specification

## Purpose

The `/carrito` page: the saved cart, delivery rules and total, and the WhatsApp message that starts an order. Nothing is charged or recorded by the web.

## Requirements

### Requirement: The cart has its own page
La web SHALL ofrecer la página `/carrito`, prerenderizada y con carga diferida, con un único encabezado de nivel 1 y título en el idioma activo.

#### Scenario: Empty cart
- **WHEN** la visitante abre `/carrito` sin nada en la cesta
- **THEN** la página lo dice y ofrece enlaces a `/stock` y `/joyeria`, sin botón de pedido

#### Scenario: Before the saved cart is read
- **WHEN** se muestra el HTML del servidor
- **THEN** no afirma que la cesta esté vacía

### Requirement: Lines can be reviewed and changed
Cada línea SHALL mostrar nombre, precio unitario, cantidad e importe, y permitir subir, bajar y retirar. La cantidad NO SHALL superar el máximo de la línea. Los cambios SHALL anunciarse a los lectores de pantalla.

#### Scenario: Limit reached
- **WHEN** la cantidad de una pieza de stock iguala las unidades disponibles
- **THEN** el control de subir queda deshabilitado y la página explica el motivo

#### Scenario: Remove and empty
- **WHEN** la visitante retira una línea o vacía la cesta
- **THEN** los importes y el contador de la cabecera cambian sin recargar

#### Scenario: Undo emptying
- **WHEN** la visitante vacía la cesta y activa «Deshacer»
- **THEN** vuelven las mismas líneas, se anuncia y el foco queda en su encabezado

### Requirement: Adding is confirmed outside the cards
En `/stock` y `/joyeria`, el resultado de «Añadir a la cesta» SHALL mostrarse en un único aviso fijo fuera de la rejilla, con enlace a `/carrito` y botón de cierre, sin temporizador y sin tapar el último botón ni el pie.

#### Scenario: Dismiss
- **WHEN** la visitante cierra el aviso o pulsa Escape
- **THEN** desaparece y, si el foco estaba en él, vuelve al botón desde el que añadió

#### Scenario: No longer true
- **WHEN** la línea avisada cambia o se retira, o la visitante navega a otra página
- **THEN** el aviso desaparece

### Requirement: The cart survives a reload
La cesta y la modalidad de entrega SHALL conservarse en el navegador. El servidor NO SHALL acceder al almacenamiento.

#### Scenario: Reload
- **WHEN** la visitante recarga la web
- **THEN** encuentra las mismas líneas y modalidad

#### Scenario: Unreadable data or blocked storage
- **WHEN** lo guardado está corrupto o el almacenamiento está bloqueado
- **THEN** la web funciona con una cesta vacía y sin errores en consola

#### Scenario: One bad line
- **WHEN** una de las líneas guardadas es inválida
- **THEN** solo se descarta esa línea

#### Scenario: Columns the database leaves empty
- **WHEN** un producto guardado no tiene descripción ni indicador de personalizable
- **THEN** la línea se conserva

#### Scenario: Two tabs
- **WHEN** la cesta cambia o se vacía en otra pestaña
- **THEN** esta pestaña muestra lo mismo sin recargar

### Requirement: Saved prices are checked against the catalogue
Al abrir la página la cesta SHALL contrastarse con el catálogo.

#### Scenario: Something changed
- **WHEN** una pieza cambió de precio, tiene menos unidades o ya no existe
- **THEN** la línea se actualiza o se retira y la página lo dice

#### Scenario: Sold out but still made to order
- **WHEN** una pieza que entró desde stock no tiene unidades y sigue activa en el catálogo
- **THEN** la línea se conserva como pieza por encargo, con un máximo de 10, y la página lo dice

#### Scenario: Catalogue unreachable
- **WHEN** la lectura falla
- **THEN** se conservan las líneas y se avisa de que el precio se confirma por WhatsApp

#### Scenario: Still checking
- **WHEN** la lectura del catálogo no ha terminado
- **THEN** la página lo dice bajo el botón de pedido, que sigue disponible

### Requirement: Shipping and total follow the shop rules
El envío peninsular SHALL costar 3,99 € y ser gratuito desde 45 € de subtotal antes de descuento; la entrega en mano SHALL ser gratuita y nombrar Perales de Tajuña, Tielmes, Morata de Tajuña y Arganda del Rey. El único descuento SHALL ser el de un cupón aplicado, calculado sobre el subtotal de productos, nunca sobre el envío. Los importes SHALL mostrarse siempre con dos decimales; la cifra de la regla «desde 45 €» va sin ellos.

#### Scenario: Below and at the threshold
- **WHEN** el subtotal es 44,99 € y la modalidad es envío
- **THEN** el envío es 3,99 € y la página dice cuánto falta para que sea gratis
- **AND** con 45 € el envío es gratis

#### Scenario: Discount does not remove free shipping
- **WHEN** el subtotal es 46,00 € y se aplica `BIENVENIDA`
- **THEN** el descuento es 4,60 €, el envío sigue gratis y el total es 41,40 €

#### Scenario: Hand delivery
- **WHEN** se elige entrega en mano
- **THEN** el envío es 0 € y se dice que el punto y la hora se acuerdan antes

### Requirement: The order is sent as a WhatsApp message
La página SHALL mostrar el mensaje que se va a escribir y ofrecer abrirlo en WhatsApp en pestaña nueva. El mensaje SHALL incluir cada línea con cantidad e importe, la modalidad, el envío y el total estimado. La web NO SHALL registrar pedidos, cobrar, vaciar la cesta ni afirmar que el mensaje se ha enviado.

#### Scenario: Message content
- **WHEN** hay dos piezas en la cesta
- **THEN** la vista previa y el enlace contienen las mismas líneas e importes, con tildes y símbolos intactos

#### Scenario: Payment is explained
- **WHEN** se lee la página
- **THEN** dice que se paga con Bizum, Revolut o transferencia después de acordar los detalles

### Requirement: No unconfirmed claims
La página NO SHALL mostrar referencias de pedido, plazos de entrega o de reclamación, «listo para enviar», descargas ni notas firmadas que nadie haya confirmado.

#### Scenario: Excluded text
- **WHEN** se recorre la página en español o en inglés
- **THEN** no aparece ninguno de esos textos

### Requirement: Operable without a pointer
Todos los controles SHALL ser alcanzables con teclado, mostrar foco visible, medir al menos 44 px de alto y la página NO SHALL desbordar en horizontal a 320 px, donde el nombre de cada pieza SHALL disponer de al menos 170 px. El botón de pedido y su ayuda SHALL ir antes de la vista previa.

#### Scenario: Keyboard order
- **WHEN** se recorre la página con tabulador
- **THEN** se pueden cambiar cantidades, modalidad y abrir el pedido

### Requirement: Returns are announced before ordering
La página del carrito SHALL mostrar, antes de enviar el pedido, el mismo resumen de devoluciones que `/cuidados` (personalizadas sin desistimiento, 14 días para las demás, garantía legal ante daño o defecto) y un enlace a `/envios-y-devoluciones`.

#### Scenario: Summary and link
- **WHEN** la cesta tiene alguna pieza
- **THEN** aparecen el resumen y un enlace a la política, alcanzable con teclado y de 44 px de alto

### Requirement: One coupon can be applied
La página SHALL ofrecer un campo de cupón operable por teclado. El código SHALL aceptarse sin distinguir mayúsculas ni espacios exteriores. SHALL haber como máximo un cupón: aplicar otro lo sustituye, y se puede quitar. Un código desconocido o fuera de fecha SHALL dar un error anunciado sin cambiar el total. La página SHALL decir que `BIENVENIDA` es para la primera compra.

#### Scenario: Apply and remove
- **WHEN** se aplica ` bienvenida `
- **THEN** aparece la línea de descuento y el total baja
- **AND** al quitarlo el total vuelve al anterior

#### Scenario: Applied to an empty cart
- **WHEN** hay un cupón aplicado y la cesta está vacía
- **THEN** el estado vacío muestra y anuncia que el código queda guardado y se aplicará al añadir una pieza

#### Scenario: Expired while applied
- **WHEN** `CUMPLESUBLIME` está aplicado y deja de ser 27 de enero antes de pedir
- **THEN** ni el total ni el mensaje llevan el descuento

### Requirement: The message carries the promotions
El mensaje de WhatsApp SHALL incluir, si hay cupón, el código, el importe descontado y el total resultante; y los viernes, que el pedido lleva un marcapáginas de regalo. La vista previa SHALL ser igual al texto enviado.

#### Scenario: Friday order with coupon
- **WHEN** es viernes en Madrid y hay un cupón aplicado
- **THEN** la página muestra el aviso del regalo y el mensaje incluye cupón, descuento y marcapáginas
