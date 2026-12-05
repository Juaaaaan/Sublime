# Spec Delta

## MODIFIED Requirements

### Requirement: The layout follows the design at each breakpoint

La banda de tres valores SHALL mostrarse en tres columnas desde el ancho grande y apilada por debajo. La tarjeta de cada línea SHALL partirse en dos columnas con reparto de un tercio y dos tercios desde el ancho grande y apilarse por debajo, y sus consejos SHALL ir en dos columnas desde el ancho medio. Las dos tarjetas de envío SHALL ir en dos columnas desde el ancho medio.

#### Scenario: Wide layout
- **WHEN** la ventana mide 1280px de ancho
- **THEN** la banda de valores tiene tres columnas de igual ancho, cada tarjeta de línea reparte su ancho en un tercio y dos tercios, los consejos van en dos columnas y las tarjetas de envío en dos

#### Scenario: Narrow layout
- **WHEN** la ventana mide 390px de ancho
- **THEN** todo se apila en una columna, el contenido no desborda horizontalmente y no hay barra de desplazamiento horizontal

#### Scenario: Medium layout
- **WHEN** la ventana mide 800px de ancho
- **THEN** la banda de valores está apilada, los consejos van en dos columnas y las dos columnas de la tarjeta de línea siguen apiladas

#### Scenario: Closing space under the dark section
- **WHEN** se mide el espacio entre la sección oscura de envío y el final de la página
- **THEN** son 96px, sin margen adicional, porque no hay un bloque posterior que separar

#### Scenario: Clearance under the header
- **WHEN** se carga la página
- **THEN** el `<h1>` queda separado de la cabecera por el espacio de la página y no por un hueco duplicado
