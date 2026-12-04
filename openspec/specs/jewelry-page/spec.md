# jewelry-page Specification

## Purpose
Define qué ofrece `/joyeria`, la página donde se ve la joyería disponible por categoría y se pide una pieza por WhatsApp, y qué no debe afirmar mientras la clienta no confirme plazos ni envíos.

## Requirements

### Requirement: The jewellery page exists and is reachable

El sitio SHALL servir `/joyeria` con un único `<h1>`, un título de documento y una descripción propios en el idioma activo, y SHALL enlazarla desde el pie y desde las tarjetas de categoría de la portada. La página SHALL renderizarse en el servidor con su cabecera y sus textos de interfaz.

#### Scenario: Direct visit
- **WHEN** una visitante abre `/joyeria`
- **THEN** ve la página de joyería y no es redirigida a la portada, con un solo `<h1>`

#### Scenario: Document title and description follow the language
- **WHEN** la visitante cambia de idioma estando en `/joyeria`
- **THEN** el título del documento y la descripción cambian al idioma elegido

#### Scenario: Server-rendered
- **WHEN** se pide `/joyeria` al servidor
- **THEN** la respuesta ya contiene el `<h1>` y el párrafo de presentación, no el documento vacío del cliente

#### Scenario: Entry points
- **WHEN** la visitante usa el pie o una tarjeta de categoría de la portada
- **THEN** llega a `/joyeria`

### Requirement: The shelf can be filtered by category

La página SHALL ofrecer «Todos» y las categorías de joyería pendientes, colgantes, pulseras, earcuff y chokers, en el orden de presentación definido, como controles de teclado que indican cuál está activo. Elegir una categoría SHALL mostrar solo sus piezas sin volver a pedir datos. «Todos» SHALL estar activo al entrar.

#### Scenario: Filtering by a category
- **WHEN** la visitante pulsa «Pendientes»
- **THEN** solo se muestran piezas de esa categoría y ese control queda marcado como activo

#### Scenario: Back to everything
- **WHEN** la visitante pulsa «Todos»
- **THEN** se muestran todas las piezas activas

#### Scenario: Keyboard operation
- **WHEN** la visitante recorre los filtros con el teclado y pulsa Intro o Espacio sobre uno
- **THEN** el filtro se aplica y su estado activo se anuncia a los lectores de pantalla

#### Scenario: A category without pieces
- **WHEN** la categoría elegida no tiene piezas
- **THEN** la página lo dice con un mensaje de lista vacía, no con un error

#### Scenario: Categories the design does not list
- **WHEN** se cargan las categorías
- **THEN** no aparecen controles para anillos, llaveros ni categorías sin definir en esta página

### Requirement: Each piece shows what the shop knows about it

Cada tarjeta SHALL mostrar la foto principal de la pieza, su nombre, su categoría, su precio en euros con el formato del idioma activo y su insignia si la tiene, y la descripción si la tiene. La tarjeta NO SHALL mostrar ninguna etiqueta fija de disponibilidad o plazo que no proceda de la base.

#### Scenario: A piece with a badge
- **WHEN** una pieza tiene insignia
- **THEN** la tarjeta muestra ese texto como insignia

#### Scenario: A piece without a badge
- **WHEN** una pieza no tiene insignia
- **THEN** la tarjeta no muestra ninguna insignia ni espacio reservado para ella

#### Scenario: Price format
- **WHEN** el idioma activo es español y una pieza cuesta 12
- **THEN** el precio se muestra como «12,00 €»

#### Scenario: Missing or broken photo
- **WHEN** una pieza no tiene foto o su foto no carga
- **THEN** la tarjeta muestra un hueco con un texto traducido y sigue siendo utilizable

#### Scenario: No unconfirmed service claims
- **WHEN** se muestra cualquier pieza
- **THEN** la página no afirma «entrega inmediata», «listo para envío» ni plazos de envío

### Requirement: A piece can be requested over WhatsApp

Cada tarjeta SHALL ofrecer un enlace «Pedir por WhatsApp» que abra una conversación con el número del estudio y un mensaje prellenado con el nombre de la pieza, su categoría y su precio. El enlace SHALL abrirse en pestaña nueva, anunciarlo a los lectores de pantalla y no añadir nada a ningún carrito.

#### Scenario: Message content
- **WHEN** la visitante pulsa «Pedir por WhatsApp» en una pieza
- **THEN** el mensaje prellenado contiene el nombre, la categoría y el precio de esa pieza, con tildes y símbolos intactos

#### Scenario: Language
- **WHEN** el idioma activo es inglés
- **THEN** el saludo y las etiquetas del mensaje están en inglés

#### Scenario: Nothing is sold on the page
- **WHEN** la visitante pulsa el enlace
- **THEN** no se registra ningún pedido ni se modifica ningún stock en la web

### Requirement: Loading, empty and failed states are distinguishable

La página SHALL mostrar un estado de carga mientras espera, un mensaje de lista vacía si no hay piezas y un mensaje de error si la lectura falla, y SHALL anunciar los cambios de estado a los lectores de pantalla sin anunciar nada al entrar. Un fallo de lectura NO SHALL presentarse como «no hay piezas».

#### Scenario: Loading
- **WHEN** las piezas aún no han llegado
- **THEN** se ve un marcador de carga y no el mensaje de lista vacía

#### Scenario: No pieces at all
- **WHEN** la lectura termina bien sin piezas
- **THEN** se ve el mensaje de lista vacía y no el de error

#### Scenario: Read failure
- **WHEN** la lectura de piezas o de categorías falla
- **THEN** se ve un mensaje de error con rol de alerta, no el de lista vacía, y la cabecera y la banda de contacto siguen visibles

### Requirement: The page offers a way to ask for something it does not show

La página SHALL cerrar con una banda que invite a quien no encuentra su pieza a escribir a `/contacto`, con un título, un texto y un enlace de acción, y una imagen con texto alternativo.

#### Scenario: Contact band
- **WHEN** la visitante pulsa el enlace de la banda final
- **THEN** llega a `/contacto`

#### Scenario: Band is present in every state
- **WHEN** la lista está cargando, vacía o en error
- **THEN** la banda sigue visible

### Requirement: The page is operable on every viewport

La rejilla SHALL ser de una columna en pantallas estrechas y crecer hasta cuatro; los filtros SHALL envolver sin desbordar; los enlaces de acción («Pedir por WhatsApp» y el de la banda) SHALL medir al menos 44 px de alto, los filtros al menos 24 px con separación suficiente entre ellos; y ningún elemento SHALL provocar desplazamiento horizontal.

#### Scenario: Narrow screen
- **WHEN** el ancho es de 390 px
- **THEN** la rejilla tiene una columna, los filtros envuelven y no hay desplazamiento horizontal

#### Scenario: Wide screen
- **WHEN** el ancho es de 1440 px
- **THEN** la rejilla tiene cuatro columnas dentro de un contenedor de 1200 px

#### Scenario: Visible focus
- **WHEN** la visitante recorre filtros y enlaces con el teclado
- **THEN** cada control enfocado muestra un anillo de foco visible

### Requirement: A piece can be added to the cart
Cada tarjeta SHALL ofrecer «Añadir a la cesta» además del enlace de WhatsApp. El enlace de WhatsApp sigue sin añadir nada a la cesta.

#### Scenario: Add
- **WHEN** la visitante activa «Añadir a la cesta»
- **THEN** el contador de la cabecera sube y la página lo anuncia sin mover el foco
