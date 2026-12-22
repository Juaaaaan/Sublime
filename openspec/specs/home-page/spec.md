# home-page Specification

## Purpose

Define qué ofrece la portada de Sublime: qué secciones presenta, a dónde lleva cada una, cómo se comporta cuando los datos o las imágenes no llegan, y qué puede hacer con teclado quien no usa ratón.

## Requirements

### Requirement: The home page says what the shop sells

La portada SHALL presentar las líneas de producto de la tienda. NO SHALL limitarse a material editorial que obligue a buscar el catálogo.

#### Scenario: Product lines are on the page
- **WHEN** se carga la portada
- **THEN** se presentan las líneas de producto de la tienda, cada una identificable. Con entrada propia solo las que tienen página: las demás aparecen igualmente, sin enlace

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

### Requirement: A failure looks like a failure

La portada SHALL distinguir un fallo de carga de un catálogo vacío, y NO SHALL dejar un
hueco sin explicación cuando una imagen no llegue.

> Esta redacción sustituye a «The home page depends on no runtime data», que se escribió al
> retirar la rejilla de destacados y dejó de ser cierta con **D-9 corregida**: la portada
> WEB tiene «Latest Release» y vuelve a consultar el catálogo. Con ella vuelven los dos
> escenarios que se habían dado por huérfanos, y **se quedan aquí**, no se mueven a stock.
> Lo que sí sigue siendo de stock es el mismo defecto en `getAvailableStock()`, que conserva
> su `[]` ante error a propósito.

#### Scenario: Products cannot be loaded
- **WHEN** la consulta del catálogo falla
- **THEN** la sección lo dice como fallo, con otra frase que la de «todavía no hay piezas», y
  no se presenta como un catálogo vacío

#### Scenario: Loading is visible
- **WHEN** la consulta del catálogo está en vuelo
- **THEN** la espera se anuncia, y no se afirma todavía ni que hay piezas ni que no las hay

#### Scenario: The rest of the page renders with no network
- **WHEN** se sirve la portada sin acceso a la base de datos
- **THEN** las demás secciones se ven completas, porque ninguna depende de una consulta

#### Scenario: An image fails to load
- **WHEN** una imagen de la portada no puede cargarse
- **THEN** no queda un hueco sin explicación

### Requirement: The workshop gallery shows real photos

La galería «En el taller» SHALL mostrar en sus cuatro marcos fotos propias de un taller de la tienda, servidas desde el propio sitio, con `NgOptimizedImage`, carga diferida y un texto alternativo traducido que describa solo lo que se ve. NO SHALL afirmar ciudad, fecha ni número de plazas.

#### Scenario: Four photos
- **WHEN** se carga la portada
- **THEN** hay cuatro imágenes locales, cada una con alternativo en el idioma activo, y ninguna es enfocable

#### Scenario: No layout shift
- **WHEN** las imágenes aún no han llegado
- **THEN** cada marco ya ocupa su proporción final
