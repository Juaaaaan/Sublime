# Spec Delta

## MODIFIED Requirements

### Requirement: The footer links the shipping and returns policy
El pie SHALL enlazar `/envios-y-devoluciones` en todas las páginas, con su etiqueta en el idioma activo. La cabecera no la enlaza.

#### Scenario: Footer link
- **WHEN** se mira el pie en es o en en
- **THEN** hay un enlace a la política con su etiqueta traducida

## ADDED Requirements

### Requirement: The footer links the legal pages
El pie SHALL enlazar `/aviso-legal`, `/politica-de-privacidad` y `/terminos-y-condiciones` en todas las páginas, con sus etiquetas en el idioma activo, en una fila propia distinta de la de colecciones y servicios. La cabecera y el menú móvil no los enlazan. Por debajo de 1280 px cada enlace SHALL tener una zona pulsable de al menos 44 px de alto (desde 1280 px puede ser compacta, como los demás enlaces del pie) y SHALL marcarse como página actual cuando se está en ella.

#### Scenario: Legal links in the footer
- **WHEN** se mira el pie en es o en en
- **THEN** hay tres enlaces legales con su etiqueta traducida, y cada uno lleva a una página que existe

#### Scenario: Not in the header
- **WHEN** se inspecciona la cabecera y el menú móvil
- **THEN** no contienen enlaces a las páginas legales
