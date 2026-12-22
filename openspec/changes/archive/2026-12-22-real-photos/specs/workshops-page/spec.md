# Spec Delta

## MODIFIED Requirements

### Requirement: Decoration does not reach assistive technology

Los iconos y los marcos de imagen de relleno SHALL ser decorativos y estar ocultos a tecnologías de asistencia, y ningún significado SHALL depender solo de un icono. Una tarjeta con foto real SHALL mostrarla con `NgOptimizedImage` y texto alternativo traducido; una sin foto conserva el marco de relleno.

#### Scenario: Icons are hidden
- **WHEN** se inspeccionan los iconos de la página
- **THEN** todos llevan `aria-hidden="true"` y ninguno es el único portador de un texto

#### Scenario: Photo and filler
- **WHEN** se carga la página
- **THEN** la tarjeta de tote bags tiene una imagen con alternativo y las otras dos un marco oculto
