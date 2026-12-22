# promotions Specification

## Purpose
Defines when each shop promotion exists and how the site announces it, so no visitor sees an offer outside its dates.

## Requirements

### Requirement: Promotions follow the Spanish calendar
Las promociones con fecha SHALL decidirse con la fecha de Europe/Madrid en el navegador, nunca con la del prerender. `CUMPLESUBLIME` (7 %) SHALL valer solo el 27 de enero de cada año; `BIENVENIDA` (10 %) SHALL valer siempre; el regalo del viernes SHALL existir solo los viernes.

#### Scenario: Around the birthday
- **WHEN** en Madrid son las 23:59 del 26 de enero o las 00:00 del 28
- **THEN** no hay barra, ni pop-up, y `CUMPLESUBLIME` no se acepta
- **AND** el 27 de enero a las 00:00 de Madrid los tres existen, sea cual sea la zona del dispositivo

#### Scenario: Prerendered page
- **WHEN** se sirve el HTML prerenderizado cualquier día
- **THEN** no contiene ningún aviso con fecha

### Requirement: The birthday is announced
El 27 de enero la web SHALL mostrar una barra bajo la cabecera y un pop-up con el código, un botón para copiarlo y un enlace a la cesta. El pop-up SHALL decir, entre el título y el código, que vale solo ese día y que se aplica a las piezas, no al envío, y ese texto SHALL ser la descripción accesible del diálogo. El pop-up SHALL cerrarse con su botón, con Escape y pulsando fuera, SHALL devolver el foco y NO SHALL reaparecer en la misma visita. NO SHALL haber contadores ni urgencia.

#### Scenario: Dismiss
- **WHEN** la visitante cierra el pop-up y navega a otra página
- **THEN** no vuelve a abrirse y la barra sigue visible

#### Scenario: Copy unavailable
- **WHEN** el navegador no permite copiar
- **THEN** el código sigue visible y seleccionable y no se anuncia que se haya copiado

#### Scenario: Cart already in use
- **WHEN** la visitante está en `/carrito` o tiene el panel o el menú abiertos
- **THEN** el pop-up no se abre
