# Spec Delta

## MODIFIED Requirements

### Requirement: The footer links the legal pages
El pie SHALL enlazar `/aviso-legal`, `/politica-de-privacidad` y `/terminos-y-condiciones` en todas las páginas, con sus etiquetas en el idioma activo, en una fila propia distinta de la de servicios. La cabecera y el menú móvil no los enlazan. Por debajo de 1280 px cada enlace SHALL tener una zona pulsable de al menos 44 px de alto (desde 1280 px puede ser compacta, como los demás enlaces del pie) y SHALL marcarse como página actual cuando se está en ella.

#### Scenario: Legal links in the footer
- **WHEN** se mira el pie en es o en en
- **THEN** hay tres enlaces legales con su etiqueta traducida, y cada uno lleva a una página que existe

#### Scenario: Not in the header
- **WHEN** se inspecciona la cabecera y el menú móvil
- **THEN** no contienen enlaces a las páginas legales

## ADDED Requirements

### Requirement: The retired collections address leads to jewellery

`/colecciones` SHALL redirigir a `/joyeria`, y ni la cabecera, ni el menú móvil, ni el pie, ni la portada, ni el sitemap SHALL enlazar la dirección antigua.

#### Scenario: Old address
- **WHEN** se abre `/colecciones`
- **THEN** se termina en `/joyeria` con su contenido

#### Scenario: No links left
- **WHEN** se inspeccionan los enlaces de la web
- **THEN** ninguno apunta a `/colecciones`
