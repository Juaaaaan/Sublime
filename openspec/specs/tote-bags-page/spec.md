# tote-bags-page Specification

## Purpose

Define qué ofrece la página `/tote-bags` de Sublime: cabecera, rejilla de tarjetas con nombre, descripción y precio, estado sin foto y accesibilidad; y qué no puede afirmar mientras el catálogo (D6) no esté confirmado por la clienta.

## Requirements

### Requirement: The tote bags page exists and is reachable

La ruta `/tote-bags` SHALL servir la página de tote bags, con título y descripción propios en el idioma activo. La navegación principal SHALL ofrecer un enlace a ella, y la tarjeta de tote bags de la portada SHALL enlazar a ella.

#### Scenario: Visiting the route
- **WHEN** se carga `/tote-bags`
- **THEN** se muestra la página de tote bags y no la portada

#### Scenario: Entering from the navigation
- **WHEN** se activa «Tote bags» en la navegación, con ratón o con teclado
- **THEN** se navega a `/tote-bags` y el enlace queda marcado como la página actual

#### Scenario: Entering from the home page
- **WHEN** se activa la tarjeta de tote bags de la portada
- **THEN** se navega a `/tote-bags`

#### Scenario: Prerendered
- **WHEN** se construye la aplicación
- **THEN** `/tote-bags` se prerrenderiza con su contenido, no con el documento de arranque del cliente

### Requirement: The page has a single top-level heading

La página SHALL tener exactamente un `<h1>` y un párrafo de presentación. Las tarjetas SHALL titularse con `<h3>` bajo un `<h2>` de la sección.

#### Scenario: Heading outline
- **WHEN** se inspecciona la estructura de encabezados
- **THEN** hay un `<h1>`, un `<h2>` de sección y un `<h3>` por tarjeta, sin saltos de nivel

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
- **THEN** las tarjetas se disponen en 4 columnas; de `md` a `xl` en 2 y por debajo de `md` se apilan en 1

### Requirement: Prices use the Spanish format

El precio SHALL formatearse en euros con coma decimal y el símbolo detrás, también en la versión inglesa del sitio.

#### Scenario: Price formatting
- **WHEN** una tote bag cuesta `13.95`
- **THEN** se muestra «13,95 €»

### Requirement: A missing photo is shown as such

Una tarjeta sin foto SHALL mostrar un recuadro con un texto que lo diga, con las mismas proporciones que tendría la foto. NO SHALL mostrar una imagen que no sea de la pieza, ni una URL ajena.

#### Scenario: Card without photo
- **WHEN** una tote bag no tiene imagen
- **THEN** la tarjeta muestra el recuadro cuadrado con el texto de «foto próxima» y no hay ningún `<img>` roto

#### Scenario: Card with photo
- **WHEN** una tote bag tiene imagen
- **THEN** se pinta con `NgOptimizedImage`, con texto alternativo propio

### Requirement: A tote bag can be added to the cart

Cada tarjeta SHALL ofrecer un botón «Añadir a la cesta», y ese botón SHALL ser lo único accionable de la tarjeta. La bolsa SHALL entrar en la misma cesta que las demás piezas, con el nombre «Tote bag …», y `/carrito` NO SHALL retirarla al contrastar la cesta con el catálogo. La página NO SHALL afirmar disponibilidad inmediata ni certificaciones del material.

#### Scenario: Adding a bag
- **WHEN** se activa el botón de una tarjeta, con ratón o con teclado
- **THEN** la bolsa entra en la cesta y un aviso lo dice, con enlace a `/carrito`

#### Scenario: Opening the cart
- **WHEN** se abre `/carrito` con una tote bag en la cesta
- **THEN** la línea se conserva, con su foto y su precio

#### Scenario: No availability or certification claim
- **WHEN** se lee el texto de la página
- **THEN** no aparece «stock», «disponible» ni «orgánico» referidos a las piezas

### Requirement: Text is translated and readable

Todo el texto de la página SHALL venir de Transloco, con el mismo conjunto de claves en es y en. Todo texto SHALL alcanzar el contraste mínimo de WCAG 2.1 AA (4,5:1 el texto normal), incluido el de las insignias sobre su fondo.

#### Scenario: Language switch
- **WHEN** se cambia el idioma a inglés
- **THEN** el título, el párrafo, los encabezados y las insignias cambian de idioma

#### Scenario: Badge contrast
- **WHEN** se mide el texto de una insignia contra su fondo
- **THEN** el contraste es al menos 4,5:1

### Requirement: Placeholder product text is marked as Spanish

Mientras el nombre y la descripción de las tarjetas sean marcadores en español de la constante (D6) y no pasen por Transloco, SHALL llevar `lang="es"`, con la interfaz en cualquier idioma, para que un lector de pantalla no los lea con voz inglesa.

#### Scenario: Interface in English
- **WHEN** la interfaz está en inglés y se inspeccionan el nombre y la descripción de una tarjeta
- **THEN** ambos llevan `lang="es"`

#### Scenario: Interface in Spanish
- **WHEN** la interfaz está en español
- **THEN** ambos siguen llevando `lang="es"`, sin efecto observable

### Requirement: The header fits on one line with the new link

Con el enlace «Tote bags» añadido, la cabecera SHALL seguir cabiendo en una sola línea a 1280px, en español y en inglés.

#### Scenario: Header at 1280px
- **WHEN** la ventana mide 1280px, en español o en inglés
- **THEN** el nombre de la marca y los 7 enlaces ocupan una sola línea cada uno, y el último enlace queda al menos 16px antes del selector de idioma

### Requirement: Real designs are shown with their mockup

Los diseños que tienen mockup SHALL figurar con su nombre real, escrito igual en los dos idiomas y marcado como español, y su propia imagen. El resto SHALL seguir mostrándose sin foto.

#### Scenario: Two designs with image
- **WHEN** se carga `/tote-bags`
- **THEN** dos tarjetas muestran su mockup con alternativo «Tote bag» y su nombre, y las demás «Foto próxima»
