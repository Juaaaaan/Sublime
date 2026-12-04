# Spec Delta

## ADDED Requirements

### Requirement: Returns are announced before ordering
La página del carrito SHALL mostrar, antes de enviar el pedido, el mismo resumen de devoluciones que `/cuidados` (personalizadas sin desistimiento, 14 días para las demás, garantía legal ante daño o defecto) y un enlace a `/envios-y-devoluciones`.

#### Scenario: Summary and link
- **WHEN** la cesta tiene alguna pieza
- **THEN** aparecen el resumen y un enlace a la política, alcanzable con teclado y de 44 px de alto
