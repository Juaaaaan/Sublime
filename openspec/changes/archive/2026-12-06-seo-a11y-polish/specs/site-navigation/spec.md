# Spec Delta

## MODIFIED Requirements

### Requirement: The current section is identifiable

La cabecera y el pie SHALL indicar en qué sección está la visitante, y SHALL exponerlo a tecnologías de asistencia, no solo visualmente.

#### Scenario: Active section
- **WHEN** se está en una página que corresponde a un enlace del menú
- **THEN** ese enlace se distingue del resto y se anuncia como la página actual

#### Scenario: Home is only active on home
- **WHEN** se está en una subpágina
- **THEN** el enlace a la portada no se marca como activo

#### Scenario: Active section in the footer
- **WHEN** se está en una página a la que enlaza el pie
- **THEN** su enlace del pie se anuncia como la página actual y los demás no

### Requirement: The small-screen menu is operable

En pantallas pequeñas la navegación SHALL ofrecerse tras un control que declare su estado, y SHALL poder usarse con teclado. El control SHALL referenciar su panel solo mientras el panel existe, y si al cerrarlo el foco estaba dentro del menú, el foco SHALL volver al control, y nunca SHALL quitársele a un elemento que la visitante haya elegido.

#### Scenario: Menu state is exposed
- **WHEN** se inspecciona el control que despliega el menú
- **THEN** declara si está desplegado o plegado, y cuando está desplegado a qué región controla; plegado no referencia ningún id inexistente

#### Scenario: Opening and closing
- **WHEN** se activa el control
- **THEN** el menú se despliega, y al activarlo de nuevo se pliega, cambiando su etiqueta accesible en consecuencia

#### Scenario: Navigating closes it
- **WHEN** se sigue un enlace desde el menú desplegado
- **THEN** el menú se pliega

#### Scenario: Closing with the focus inside returns it
- **WHEN** el foco está dentro del menú y este se cierra con Esc, al pulsar la capa que lo cubre o al pulsar Atrás en el navegador
- **THEN** el menú se pliega y el foco queda en el control del menú, no en el `body`

#### Scenario: Closing never steals a chosen focus
- **WHEN** el menú se cierra porque la visitante pulsa o tabula a otro control de la página
- **THEN** el foco permanece en ese control

### Requirement: Care has one name
La cabecera, el menú, el pie y el título del documento SHALL llamar igual a `/cuidados` en cada idioma: «Cuidados y tiempos» y «Care & times».

#### Scenario: Same label
- **WHEN** se comparan la cabecera y el pie
- **THEN** la etiqueta de `/cuidados` coincide en es y en en

#### Scenario: Same name in the document title
- **WHEN** se abre `/cuidados`
- **THEN** el título del documento empieza por el mismo nombre que la cabecera
