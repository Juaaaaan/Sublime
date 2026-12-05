# Spec Delta

## MODIFIED Requirements

### Requirement: Each tote bag is shown as a card

Cada tote bag SHALL mostrarse como una tarjeta con su foto (o el estado sin foto), su nombre, su descripción y su precio. La insignia SHALL aparecer solo si la pieza la tiene.

#### Scenario: Card content
- **WHEN** se muestra una tote bag con nombre, descripción, precio e insignia
- **THEN** la tarjeta presenta los cuatro datos, con el precio a la derecha del nombre

#### Scenario: No badge
- **WHEN** una tote bag no tiene insignia
- **THEN** la tarjeta no pinta ninguna insignia vacía

#### Scenario: Grid columns
- **WHEN** la ventana mide 1280px
- **THEN** las tarjetas se disponen en 3 columnas; de `md` a `lg` en 2 y por debajo de `md` se apilan en 1
