# browser-verification Specification

## Purpose
Define qué debe poder comprobarse en un navegador real antes de dar un change por terminado, de modo que los fallos que no se ven ni en un test unitario ni en el HTML servido —errores de consola, hidratación rota, controles inalcanzables con teclado, preferencias que no sobreviven a una recarga— dejen de descubrirse en producción.

## Requirements

### Requirement: Pages load without console errors

Cada ruta del sitio SHALL cargarse en un navegador sin errores en consola ni avisos de hidratación.

#### Scenario: Clean console on every route
- **WHEN** se carga cada una de las rutas del sitio en un navegador
- **THEN** la consola no registra ningún error ni ningún aviso de discrepancia de hidratación

#### Scenario: Hydration warnings are observable at all
- **WHEN** se ejecuta la comprobación
- **THEN** se hace sobre una versión de la aplicación que **sí emite** esos avisos, no sobre una compilación de producción que los elimina

### Requirement: The site is operable with a keyboard

Toda la navegación SHALL poder recorrerse y accionarse con el teclado, y el elemento enfocado SHALL ser visible.

#### Scenario: Reaching every navigation control
- **WHEN** se recorre la página con el tabulador desde el principio
- **THEN** se alcanzan todos los enlaces y controles de la cabecera y del pie, en un orden que sigue al visual

#### Scenario: The focused element is visible
- **WHEN** un control recibe el foco por teclado
- **THEN** su indicador de foco es perceptible y no depende solo de un cambio de color

### Requirement: Preferences survive a reload

Una preferencia elegida por la visitante SHALL mantenerse al recargar la página en un navegador real, no solo al reiniciar el servicio que la guarda.

#### Scenario: Language choice after reload
- **WHEN** se elige un idioma y se recarga la página
- **THEN** la página se muestra en el idioma elegido

### Requirement: The rendered page can be captured for review

SHALL poder obtenerse una captura de cada ruta tal como se renderiza, para compararla con el diseño.

#### Scenario: Capture per route
- **WHEN** se ejecuta la comprobación de navegador
- **THEN** queda una captura de página completa por ruta, en una carpeta que no se versiona
