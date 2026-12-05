# Spec Delta

## ADDED Requirements

### Requirement: The header fits at every width
La cabecera SHALL caber en su fila sin que ningún control salga de la ventana ni la marca quede recortada desde 320 px. La barra de enlaces SHALL mostrarse desde 1280 px, en una línea; por debajo SHALL sustituirse por el menú.

#### Scenario: Narrow widths
- **WHEN** la ventana mide 320, 390, 768 o 1024 px, en español o en inglés
- **THEN** la marca, la cesta y el control del menú se ven enteros dentro de la cabecera y no hay barra de enlaces

#### Scenario: Desktop width
- **WHEN** la ventana mide 1280 px o más
- **THEN** se ven los 7 enlaces en una línea y no hay control de menú

### Requirement: The menu carries every page
El menú SHALL enlazar las páginas de la barra y además `/joyeria` y `/talleres`. Por debajo de 640 px SHALL contener el selector de idioma, que fuera del menú no se muestra.

#### Scenario: Extra pages
- **WHEN** se despliega el menú
- **THEN** aparecen «Joyería» y «Talleres», que la barra de escritorio no muestra

#### Scenario: Language on a phone
- **WHEN** la ventana mide 390 px y se despliega el menú
- **THEN** el selector de idioma está en el menú y cambiar de idioma funciona

### Requirement: The menu can always be left and fully read
El menú desplegado SHALL poder recorrerse entero aunque no quepa en la ventana, SHALL impedir que la página se desplace debajo, y SHALL cerrarse con Esc (devolviendo el foco a su control), al pulsar fuera, al cambiar de página, cuando el foco sale de la cabecera y al alcanzar el ancho de escritorio.

#### Scenario: Short window
- **WHEN** la ventana mide 667×375 y el menú está desplegado
- **THEN** se alcanza el último enlace desplazando el menú

#### Scenario: Escape
- **WHEN** se pulsa Esc con el menú desplegado
- **THEN** se cierra y el foco vuelve a su control

#### Scenario: Outside tap does not activate content
- **WHEN** la ventana mide menos de 1280 px, el menú está desplegado y se toca o pulsa bajo su panel, sobre un enlace de la página
- **THEN** el menú se cierra, la dirección y la posición de la página no cambian y el enlace no se activa

#### Scenario: Resize
- **WHEN** la ventana pasa a 1280 px y vuelve a estrecharse
- **THEN** el menú está plegado y la página se desplaza con normalidad

### Requirement: Care has one name
La cabecera, el menú y el pie SHALL llamar igual a `/cuidados` en cada idioma: «Cuidados y tiempos» y «Care & times».

#### Scenario: Same label
- **WHEN** se comparan la cabecera y el pie
- **THEN** la etiqueta de `/cuidados` coincide en es y en en
