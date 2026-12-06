# build-toolchain Specification

## Purpose
Define lo que el proyecto declara y garantiza sobre su cadena de herramientas: el runtime que necesita, la coherencia de versiones de Angular y la ausencia de dependencias sin uso, de modo que compilar, probar y renderizar en servidor sigan siendo reproducibles.

## Requirements

### Requirement: The required runtime is declared
`package.json` SHALL declarar el rango de Node que exige la versión de Angular instalada, de modo que un entorno con un Node incompatible falle al instalar y no al compilar.

#### Scenario: Engines match Angular
- **WHEN** se lee `package.json`
- **THEN** `engines.node` existe e incluye únicamente versiones que `@angular/core` admite

### Requirement: Angular packages share one major version
Todos los paquetes `@angular/*` y las herramientas de Angular (`cli`, `build`, `compiler-cli`, `ssr`) SHALL estar en el mismo major, y TypeScript SHALL estar dentro del rango que exige `@angular/compiler-cli`.

#### Scenario: One major
- **WHEN** se comparan las versiones de los `@angular/*` de `package.json`
- **THEN** todas comparten major y no hay mezcla de dos majors

#### Scenario: TypeScript inside the supported range
- **WHEN** se compara la versión de `typescript` con la `peerDependency` de `@angular/compiler-cli`
- **THEN** la versión instalada la satisface

### Requirement: No unused dependencies
El proyecto SHALL NOT declarar dependencias que ningún fichero del repositorio use. En particular no SHALL declarar `@angular/animations` ni `@angular/cdk` mientras no haya código que los importe.

#### Scenario: Retired packages stay retired
- **WHEN** se leen las dependencias de `package.json`
- **THEN** no aparecen `@angular/animations` ni `@angular/cdk`, y ningún fichero de `src/` los importa

### Requirement: The project builds, tests and renders after the upgrade
Tras la migración, la compilación de producción, los tests unitarios, los e2e, la hidratación y el renderizado en servidor SHALL pasar con las mismas garantías que antes, sin cambio visible para la visitante.

#### Scenario: Quality gates
- **WHEN** se ejecutan `lint`, `lint:tokens`, `test:coverage`, `build`, `test:ssr`, `test:e2e` y `test:e2e:hydration`
- **THEN** todos terminan en verde, la compilación no emite aviso de presupuesto (el paquete inicial queda por debajo de 500 kB) y la cobertura no baja del umbral de 80 % por fichero que impone `karma.config.js`

#### Scenario: Vulnerability report is compared
- **WHEN** se ejecuta `npm audit` tras la migración
- **THEN** el resultado queda registrado con cifras reales en `design.md`, el número de paquetes con vulnerabilidades críticas o altas no supera el de la línea base y `npm audit --omit=dev` no encuentra ninguna
