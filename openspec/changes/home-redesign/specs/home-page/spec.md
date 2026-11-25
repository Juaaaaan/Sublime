# Spec Delta

## Purpose

Define qué ofrece la portada de Sublime: qué secciones presenta, a dónde lleva cada una, cómo se comporta cuando los datos o las imágenes no llegan, y qué puede hacer con teclado quien no usa ratón.

## ADDED Requirements

### Requirement: The home page says what the shop sells

La portada SHALL presentar las líneas de producto de la tienda. NO SHALL limitarse a material editorial que obligue a buscar el catálogo.

#### Scenario: Product lines are on the page
- **WHEN** se carga la portada
- **THEN** se presentan las líneas de producto de la tienda, cada una identificable y con su entrada propia

#### Scenario: Only lines with a page are linked
- **WHEN** una línea de producto todavía no tiene página
- **THEN** se presenta sin enlace a una página inexistente, y no se ofrece un enlace que redirija en silencio a otro sitio

### Requirement: Every interactive element works with a keyboard

Todo elemento de la portada que lleve a algún sitio o haga algo SHALL poder activarse con teclado, y SHALL anunciarse como el control que es.

#### Scenario: Activating a navigation element
- **WHEN** se enfoca con teclado un elemento que navega y se pulsa Intro
- **THEN** se navega al mismo destino al que llevaría el ratón

#### Scenario: Focusable elements are announced
- **WHEN** un elemento de la portada puede recibir foco
- **THEN** se expone con el rol que corresponde a lo que hace, y no como contenido sin rol

#### Scenario: Calls to action lead somewhere
- **WHEN** se activa cualquier llamada a la acción de la portada
- **THEN** se llega a su destino, con ratón y con teclado

### Requirement: The home page carries no hardcoded copy

Todo el texto visible de la portada SHALL provenir del sistema de traducciones, en los dos idiomas.

#### Scenario: Copy follows the active language
- **WHEN** se cambia el idioma activo
- **THEN** todo el texto de la portada cambia de idioma, incluidas las etiquetas accesibles y los textos alternativos de las imágenes

#### Scenario: No literal strings in the markup
- **WHEN** se inspecciona el marcado de la portada
- **THEN** no contiene cadenas de interfaz escritas directamente, salvo nombres de marca

### Requirement: Missing data does not break the page

La portada SHALL seguir siendo utilizable cuando los datos o las imágenes no lleguen.

#### Scenario: Products cannot be loaded
- **WHEN** la consulta de productos falla o no devuelve nada
- **THEN** la sección lo indica y el resto de la portada sigue funcionando

#### Scenario: An image fails to load
- **WHEN** la imagen de una pieza no puede cargarse
- **THEN** se muestra un respaldo visual en su lugar, y no queda un hueco

#### Scenario: Loading is visible
- **WHEN** los datos están en camino
- **THEN** la sección lo indica en lugar de aparentar estar vacía
