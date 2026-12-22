# Spec Delta

## ADDED Requirements

### Requirement: The terms describe the promotions
Los términos SHALL indicar, en es y en: porcentaje y código de cada cupón, que `CUMPLESUBLIME` vale solo el 27 de enero, que `BIENVENIDA` es para la primera compra y se comprueba al confirmar el pedido, que no se acumulan, que se aplican a productos y no al envío, y que los pedidos hechos en viernes llevan un marcapáginas de regalo.

#### Scenario: Conditions section
- **WHEN** se abre `/terminos-y-condiciones`
- **THEN** hay un apartado de promociones con esas condiciones
