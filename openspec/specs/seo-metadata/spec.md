# seo-metadata Specification

## Purpose
Define lo que cada página del sitio publica para buscadores y redes sociales —título, descripción, canónica, imagen social e indexado— y el contenido del sitemap y de `robots.txt`.

## Requirements

### Requirement: Each page publishes its own metadata
Cada página SHALL publicar título, descripción, URL canónica y etiquetas de Open Graph y de Twitter en el idioma activo, todas coherentes entre sí. La imagen social SHALL llevar texto alternativo traducido.

#### Scenario: Title and description follow the language
- **WHEN** se está en una página y se cambia el idioma
- **THEN** el título, la descripción y las etiquetas sociales cambian al otro idioma y siguen coincidiendo entre sí

#### Scenario: Social tags match the page
- **WHEN** se inspecciona el `<head>` de cualquier página con metadatos
- **THEN** `twitter:title` y `og:title` son iguales, `twitter:description` y `og:description` son iguales, hay `twitter:image` y `og:image` y `og:image:alt` no está vacío

#### Scenario: Canonical is unique
- **WHEN** se navega entre páginas
- **THEN** el `<head>` contiene exactamente una URL canónica, la de la página actual

### Requirement: Care is titled like its section
El título del documento de `/cuidados` SHALL usar el nombre de su sección: «Cuidados y tiempos | Sublime» en español y «Care & times | Sublime» en inglés.

#### Scenario: Care title in Spanish
- **WHEN** se abre `/cuidados` en español
- **THEN** el título del documento es «Cuidados y tiempos | Sublime»

#### Scenario: Care title in English
- **WHEN** se abre `/cuidados` en inglés
- **THEN** el título del documento es «Care & times | Sublime»

### Requirement: The cart is not indexed
`/carrito` SHALL pedir a los buscadores que no la indexen y SHALL estar ausente del sitemap. Las demás páginas SHALL seguir siendo indexables.

#### Scenario: Cart page
- **WHEN** se inspecciona el `<head>` de `/carrito`
- **THEN** contiene `robots` con `noindex`

#### Scenario: Other pages
- **WHEN** se navega de `/carrito` a otra página
- **THEN** el `<head>` ya no contiene `noindex`

#### Scenario: Not in the sitemap
- **WHEN** se lee `sitemap.xml`
- **THEN** no contiene `/carrito`

### Requirement: The sitemap lists every indexable page
`sitemap.xml` SHALL listar la portada y todas las páginas indexables del sitio, y `robots.txt` SHALL permitir el rastreo y apuntar al sitemap.

#### Scenario: Workshops is listed
- **WHEN** se lee `sitemap.xml`
- **THEN** contiene `/talleres` además de las demás páginas indexables

#### Scenario: Robots points to the sitemap
- **WHEN** se lee `robots.txt`
- **THEN** permite el rastreo e indica la URL del sitemap

### Requirement: An unknown address is not found
Una dirección que no existe SHALL responder con estado 404 y una página propia con `noindex` y sin canónica; no SHALL redirigir a la portada.

#### Scenario: Unknown address
- **WHEN** se pide una dirección que no corresponde a ninguna página
- **THEN** la respuesta es 404, con `robots` `noindex`, sin canónica y con un enlace a la portada

### Requirement: The brand is described as structured data
`index.html` SHALL declarar en JSON-LD una `Organization` y un `WebSite` llamados «Sublime Craft Art», con el mismo dominio, correo y teléfono que la web.

#### Scenario: Brand data
- **WHEN** se lee el HTML de cualquier página
- **THEN** contiene la organización, con su Instagram en `sameAs`

