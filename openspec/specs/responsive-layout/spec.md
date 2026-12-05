# responsive-layout Specification

## Purpose
Define lo que toda página del sitio cumple en pantallas estrechas: márgenes, ausencia de desbordes y recortes, tamaño de las zonas pulsables y legibilidad.

## Requirements

### Requirement: Mobile side margins
Por debajo de 768 px, cabecera, pie y contenido de todas las páginas SHALL dejar 16 px a cada lado.

#### Scenario: Same margin everywhere
- **WHEN** se mide cualquier ruta a 390 px
- **THEN** el contenido empieza a 16 px del borde, salvo las bandas de color a sangre

### Requirement: Nothing overflows or is cut
A 320, 390 y 768 px ningún texto ni control SHALL quedar recortado ni fuera de la ventana.

#### Scenario: Home mosaic
- **WHEN** la portada mide 320, 390 o 768 px
- **THEN** el título y la antecabeza de cada tarjeta del mosaico se ven enteros y con contraste de al menos 4,5:1

#### Scenario: Workshop form
- **WHEN** `/talleres` mide 320 px
- **THEN** los campos del formulario miden al menos 220 px de ancho

### Requirement: Touch targets
Por debajo de 1280 px, los enlaces del menú y del pie, los chips que son controles, los enlaces sueltos de la portada y los botones del panel de la cesta SHALL tener al menos 44 px de zona pulsable en la dirección que no ocupan por completo, sin solaparse entre sí.

#### Scenario: Chips keep their look
- **WHEN** se pulsa 8 px por encima o por debajo de un chip accionable
- **THEN** el chip responde y su dibujo sigue midiendo 24 px

### Requirement: Headlines scale down
Por debajo de 768 px ningún titular SHALL superar 32 px.

#### Scenario: Home and tote bags
- **WHEN** `/` y `/tote-bags` miden 390 px
- **THEN** su `h1` y sus `h2` miden 32 px o menos
