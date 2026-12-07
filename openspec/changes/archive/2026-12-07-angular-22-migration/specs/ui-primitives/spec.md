# Spec Delta

## MODIFIED Requirements

### Requirement: Primitives carry no hardcoded UI copy

Ningún primitivo SHALL incluir texto de interfaz fijo. Todo el texto visible SHALL llegar desde quien lo usa.

#### Scenario: Text comes from the caller
- **WHEN** se inspecciona la plantilla de cualquier primitivo
- **THEN** no contiene cadenas de UI en español ni en inglés, salvo las que recibe por entrada

#### Scenario: Icon-only controls are labelled
- **WHEN** un primitivo renderiza un control sin texto visible, como el botón de cierre del panel de la cesta
- **THEN** recibe su etiqueta accesible desde quien lo usa

## REMOVED Requirements

### Requirement: Modal is safe during server rendering
**Reason**: el componente `app-modal` no lo usa ninguna página ni ruta (el panel de la cesta usa la directiva `appModalDialog`, cubierta por los requisitos «The drawer behaves as a dialog» y «SSR compatibility» del spec `cart-drawer`) y era el único consumidor de `@angular/cdk`. Se retira el componente y la dependencia.
**Migration**: el comportamiento de un diálogo modal accesible (foco atrapado y cierre con Escape) sigue cubierto por el requisito «The drawer behaves as a dialog» del panel de la cesta. Si hiciera falta un modal genérico, se recupera `ui/modal/` desde git y se vuelve a añadir `@angular/cdk`.
