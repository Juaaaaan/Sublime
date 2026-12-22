# Spec Delta

## ADDED Requirements

### Requirement: Real designs are shown with their mockup

Los diseños que tienen mockup SHALL figurar con su nombre real, escrito igual en los dos idiomas y marcado como español, y su propia imagen. El resto SHALL seguir mostrándose sin foto.

#### Scenario: Two designs with image
- **WHEN** se carga `/tote-bags`
- **THEN** dos tarjetas muestran su mockup con alternativo «Tote bag» y su nombre, y las demás «Foto próxima»
