# Spec Delta

## ADDED Requirements

### Requirement: The retired collections address leads to jewellery

`/colecciones` SHALL redirigir a `/joyeria`, y ni la cabecera, ni el menú móvil, ni el pie, ni la portada, ni el sitemap SHALL enlazar la dirección antigua.

#### Scenario: Old address
- **WHEN** se abre `/colecciones`
- **THEN** se termina en `/joyeria` con su contenido

#### Scenario: No links left
- **WHEN** se inspeccionan los enlaces de la web
- **THEN** ninguno apunta a `/colecciones`
