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

La cabecera SHALL indicar en qué sección está la visitante, y SHALL exponerlo a tecnologías de asistencia, no solo visualmente.

#### Scenario: Active section
- **WHEN** se está en una página que corresponde a un enlace del menú
- **THEN** ese enlace se distingue del resto y se anuncia como la página actual

#### Scenario: Home is only active on home
- **WHEN** se está en una subpágina
- **THEN** el enlace a la portada no se marca como activo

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

En pantallas pequeñas la navegación SHALL ofrecerse tras un control que declare su estado, y SHALL poder usarse con teclado.

#### Scenario: Menu state is exposed
- **WHEN** se inspecciona el control que despliega el menú
- **THEN** declara si está desplegado o plegado, y a qué región controla

#### Scenario: Opening and closing
- **WHEN** se activa el control
- **THEN** el menú se despliega, y al activarlo de nuevo se pliega, cambiando su etiqueta accesible en consecuencia

#### Scenario: Navigating closes it
- **WHEN** se sigue un enlace desde el menú desplegado
- **THEN** el menú se pliega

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
- **THEN** hay un enlace a la política con su etiqueta traducida, y sigue sin haber enlaces de privacidad ni de términos
