# site-navigation Specification

## Purpose
Define el comportamiento observable de la navegación del sitio —la cabecera persistente y el pie— incluidos los enlaces que ofrece, cómo señala dónde está la visitante, el estado del carrito, el menú en pantallas pequeñas y la elección de idioma de un sitio bilingüe.

## Requirements

### Requirement: Navigation only offers pages that exist

La navegación SHALL enlazar únicamente a páginas que existen. NO SHALL mostrar un enlace que lleve a una redirección silenciosa ni a una página vacía.

#### Scenario: Every navigation link resolves
- **WHEN** se activa cualquier enlace de la cabecera o del pie
- **THEN** se llega a la página correspondiente, y no a la portada por redirección del comodín

#### Scenario: A section not yet built is absent
- **WHEN** una sección del diseño todavía no tiene página
- **THEN** no aparece en la navegación, ni como enlace inactivo ni como texto que lo aparente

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

### Requirement: Navigation carries no hardcoded copy

Todo el texto visible de la cabecera y del pie, y toda etiqueta accesible de sus controles, SHALL provenir del sistema de traducciones en los dos idiomas.

#### Scenario: Labels follow the active language
- **WHEN** se cambia el idioma activo
- **THEN** los enlaces, los títulos de columna del pie y las etiquetas accesibles de los controles cambian de idioma

#### Scenario: No literal strings in the markup
- **WHEN** se inspecciona el marcado de la cabecera y del pie
- **THEN** no contiene cadenas de interfaz escritas directamente, incluidas las etiquetas accesibles de los botones de solo icono

#### Scenario: A brand name is not interface copy
- **WHEN** el marcado contiene el nombre de la marca o un identificador de una cuenta
- **THEN** puede escribirse directamente y NO SHALL pasar por el sistema de traducciones, porque no se traduce el nombre de una marca ni un identificador

### Requirement: The cart shows how much it holds

La cabecera SHALL mostrar el número de piezas del carrito cuando haya alguna, y SHALL mantenerlo al día cuando el carrito cambie.

#### Scenario: Cart with items
- **WHEN** el carrito tiene piezas
- **THEN** la cabecera muestra su número y lo anuncia de forma accesible junto a la acción de abrir el carrito

#### Scenario: Empty cart
- **WHEN** el carrito está vacío
- **THEN** no se muestra ningún contador

#### Scenario: Count follows the cart
- **WHEN** se añade o se quita una pieza
- **THEN** el número mostrado cambia en consecuencia, sin recargar la página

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

### Requirement: The visitor chooses the language

El sitio SHALL ofrecer un control visible para elegir entre español e inglés, y SHALL recordar la elección entre visitas.

#### Scenario: Switching language
- **WHEN** se elige el otro idioma en el control
- **THEN** el contenido traducido de la página cambia de idioma sin recargar

#### Scenario: Choice survives a reload
- **WHEN** se recarga la página tras haber elegido un idioma
- **THEN** se mantiene el idioma elegido, por encima del idioma del navegador

#### Scenario: Current language is identifiable
- **WHEN** se inspecciona el control
- **THEN** el idioma activo se distingue del otro y se expone a tecnologías de asistencia

#### Scenario: First visit without a stored choice
- **WHEN** alguien visita el sitio por primera vez
- **THEN** se usa el idioma de su navegador si es uno de los disponibles, y español en caso contrario

#### Scenario: Server rendering without browser storage
- **WHEN** la página se renderiza en el servidor, donde no hay almacenamiento del navegador
- **THEN** el renderizado se completa sin error y no se rompe la hidratación posterior

### Requirement: Pages have a document title

Cada página SHALL tener un título de documento propio.

#### Scenario: Title per page
- **WHEN** se navega a cualquier página del sitio
- **THEN** el título del documento identifica esa página y no es el mismo para todas

### Requirement: The footer links the shipping and returns policy
El pie SHALL enlazar `/envios-y-devoluciones` en todas las páginas, con su etiqueta en el idioma activo. La cabecera no la enlaza.

#### Scenario: Footer link
- **WHEN** se mira el pie en es o en en
- **THEN** hay un enlace a la política con su etiqueta traducida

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
La cabecera, el menú, el pie y el título del documento SHALL llamar igual a `/cuidados` en cada idioma: «Cuidados y tiempos» y «Care & times».

#### Scenario: Same label
- **WHEN** se comparan la cabecera y el pie
- **THEN** la etiqueta de `/cuidados` coincide en es y en en

#### Scenario: Same name in the document title
- **WHEN** se abre `/cuidados`
- **THEN** el título del documento empieza por el mismo nombre que la cabecera

### Requirement: The footer links the legal pages
El pie SHALL enlazar `/aviso-legal`, `/politica-de-privacidad` y `/terminos-y-condiciones` en todas las páginas, con sus etiquetas en el idioma activo, en una fila propia distinta de la de servicios. La cabecera y el menú móvil no los enlazan. Por debajo de 1280 px cada enlace SHALL tener una zona pulsable de al menos 44 px de alto (desde 1280 px puede ser compacta, como los demás enlaces del pie) y SHALL marcarse como página actual cuando se está en ella.

#### Scenario: Legal links in the footer
- **WHEN** se mira el pie en es o en en
- **THEN** hay tres enlaces legales con su etiqueta traducida, y cada uno lleva a una página que existe

#### Scenario: Not in the header
- **WHEN** se inspecciona la cabecera y el menú móvil
- **THEN** no contienen enlaces a las páginas legales

### Requirement: The retired collections address leads to jewellery

`/colecciones` SHALL redirigir a `/joyeria`, y ni la cabecera, ni el menú móvil, ni el pie, ni la portada, ni el sitemap SHALL enlazar la dirección antigua.

#### Scenario: Old address
- **WHEN** se abre `/colecciones`
- **THEN** se termina en `/joyeria` con su contenido

#### Scenario: No links left
- **WHEN** se inspeccionan los enlaces de la web
- **THEN** ninguno apunta a `/colecciones`
