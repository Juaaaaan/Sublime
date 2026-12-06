# performance-budget Specification

## Purpose
Fija el presupuesto de peso del paquete inicial de la aplicación para que la primera carga siga siendo ligera conforme crecen las páginas.

## Requirements

### Requirement: The initial bundle stays under budget
El paquete inicial de la compilación de producción (los ficheros que `index.html` carga al arrancar) SHALL pesar como máximo 500 kB, sin quitar ni degradar funcionalidad visible. La compilación SHALL terminar sin avisos de presupuesto.

#### Scenario: Production build
- **WHEN** se ejecuta la compilación de producción
- **THEN** la suma de los ficheros iniciales no supera 500 kB y no hay aviso de presupuesto inicial

#### Scenario: Analytics does not block start-up
- **WHEN** la página se carga en un navegador
- **THEN** la aplicación se arranca e hidrata sin esperar al script de analítica, y fuera de Vercel no aparece ningún error de consola por él

#### Scenario: The cart panel still slides
- **WHEN** se abre y se cierra el panel del carrito con el movimiento reducido desactivado
- **THEN** entra y sale deslizándose desde la derecha, y con el movimiento reducido activado aparece y desaparece sin animación

#### Scenario: Styles contain only used classes
- **WHEN** se inspecciona el CSS generado
- **THEN** no contiene clases que solo aparecen en documentación, especificaciones de OpenSpec o capturas
