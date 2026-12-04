## MODIFIED Requirements

### Requirement: The page does not promise what it cannot do

Mientras las tote bags no se puedan añadir a la cesta (catálogo de marcador, D6), sus tarjetas SHALL ser contenido estático: sin cursor de enlace, sin efecto de pulsación y sin entrar en el orden de tabulación. La página NO SHALL afirmar disponibilidad inmediata ni certificaciones del material.

#### Scenario: Cards are not interactive
- **WHEN** se recorre la página con la tecla Tab
- **THEN** ninguna tarjeta recibe el foco

#### Scenario: No availability or certification claim
- **WHEN** se lee el texto de la página
- **THEN** no aparece «stock», «disponible» ni «orgánico» referidos a las piezas
