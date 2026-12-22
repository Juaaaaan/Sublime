# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
