## ADDED Requirements

### Requirement: Hand delivery towns are named
La tarjeta de entrega en mano SHALL nombrar Perales de Tajuña, Tielmes, Morata de Tajuña y Arganda del Rey, desde el mismo dato que usa el carrito, y SHALL decir que en ellos es gratuita (confirmado por el usuario el 2026-12-03).

#### Scenario: Towns on the card
- **WHEN** se lee la tarjeta de entrega en mano
- **THEN** aparecen los cuatro municipios, que la entrega en mano es gratuita y que el punto y el horario se acuerdan antes

## MODIFIED Requirements

### Requirement: The page makes no unconfirmed claims

La página NO SHALL afirmar ningún lugar, certificación, material de empaquetado o composición del producto, plazo de servicio o promesa de servicio que la clienta no haya confirmado. NO SHALL escribirse en primera persona como biografía de la artesana, y NO SHALL atribuirse ninguna frase a una persona real.

#### Scenario: No named place
- **WHEN** se inspecciona el texto de la página
- **THEN** no nombra ningún municipio ni región distinto de los cuatro de la entrega en mano confirmados

#### Scenario: No material or certification claims
- **WHEN** se inspecciona el texto de la página
- **THEN** no afirma que el empaquetado sea biodegradable ni que el algodón sea orgánico, ni que las piezas sean hipoalergénicas

#### Scenario: No service promises
- **WHEN** se inspecciona el texto de la página
- **THEN** no promete número de seguimiento, solución inmediata ni el contenido concreto del paquete

#### Scenario: Lead times are indicative and say when they start
- **WHEN** se lee la cabecera de la página
- **THEN** una línea dice que los plazos son orientativos y que empiezan a contar cuando se ha hablado con la tienda y la clienta ha confirmado el pago

#### Scenario: Hand delivery is not presented as free without a zone
- **WHEN** se lee la tarjeta de entrega en mano
- **THEN** la gratuidad se afirma solo para los cuatro municipios confirmados, nunca sin nombrar la zona
