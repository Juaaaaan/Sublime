# Spec Delta

## ADDED Requirements

### Requirement: The workshop gallery shows real photos

La galería «En el taller» SHALL mostrar en sus cuatro marcos fotos propias de un taller de la tienda, servidas desde el propio sitio, con `NgOptimizedImage`, carga diferida y un texto alternativo traducido que describa solo lo que se ve. NO SHALL afirmar ciudad, fecha ni número de plazas.

#### Scenario: Four photos
- **WHEN** se carga la portada
- **THEN** hay cuatro imágenes locales, cada una con alternativo en el idioma activo, y ninguna es enfocable

#### Scenario: No layout shift
- **WHEN** las imágenes aún no han llegado
- **THEN** cada marco ya ocupa su proporción final
