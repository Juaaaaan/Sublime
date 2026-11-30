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

### Requirement: The home page depends on no runtime data

Tras D-9 la portada SHALL renderizarse entera sin consultar nada: retirada la rejilla de
destacados, no le queda ninguna llamada a Supabase. Por eso prerenderiza completa y no puede
mostrar un recuadro vacío cuando la red falla.

#### Scenario: The page renders with no network
- **WHEN** se sirve la portada sin acceso a la base de datos
- **THEN** se ve completa, porque ninguna de sus cinco secciones depende de una consulta

#### Scenario: An image fails to load
- **WHEN** una imagen de la portada no puede cargarse
- **THEN** no queda un hueco sin explicación

> Los escenarios *Products cannot be loaded* y *Loading is visible* que este requisito tenía
> **se quedaron sin sujeto** al retirar la rejilla de destacados: la portada ya no carga datos.
> No se borran por desaparecer el síntoma — siguen siendo ciertos donde sí hay consulta, que es
> `/stock`, con `getAvailableStock()` devolviendo `[]` ante error, indistinguible de «no hay
> piezas» (D-5). **Al archivar este change hay que moverlos a la capacidad de stock**, no
> dejarlos caer. La tarea 6.3 arregla el respaldo de imagen en `product-card`, que es donde el
> catálogo lo necesita.

