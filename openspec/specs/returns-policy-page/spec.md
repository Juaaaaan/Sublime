# returns-policy-page Specification

## Purpose
Define el comportamiento observable de la página de envíos y devoluciones: quién vende, cómo llega un pedido, cuándo se puede devolver, qué pasa si llega dañado, y qué datos siguen sin rellenar.

## Requirements

### Requirement: The policy has its own page
`/envios-y-devoluciones` SHALL existir, generarse en el servidor con su contenido completo, hidratarse sin avisos y tener título y descripción propios. SHALL tener un único `<h1>`, un `<h2>` por apartado sin saltos de nivel, y todo su texto en el idioma activo.

#### Scenario: Prerendered content
- **WHEN** se pide la página al servidor construido
- **THEN** la respuesta contiene su título y el texto de sus apartados

#### Scenario: One heading outline
- **WHEN** se recorren sus encabezados
- **THEN** hay un solo `<h1>` y ningún nivel se salta

#### Scenario: The page follows the language
- **WHEN** la visitante cambia de idioma
- **THEN** todo el texto visible cambia, incluidos los marcadores de dato pendiente

### Requirement: Missing data is shown as pending
La página SHALL mostrar el nombre o razón social, el NIF, la dirección, el correo para devoluciones, quién paga el envío de vuelta y el plazo de aviso de daños desde un único conjunto de datos. Mientras un dato no exista SHALL mostrar en su lugar «Pendiente de rellenar» (en inglés, «To be completed»), y NO SHALL sustituirlo por un valor supuesto.

#### Scenario: Empty data
- **WHEN** ningún dato está rellenado
- **THEN** los seis aparecen como pendientes y no hay ningún enlace de correo

#### Scenario: Filled data
- **WHEN** un dato se rellena en el conjunto de datos
- **THEN** la página lo muestra en lugar del marcador sin cambiar el marcado, y un correo relleno es un enlace `mailto:`

### Requirement: Withdrawal is explained
La página SHALL decir que las piezas no personalizadas, se compren en stock o se fabriquen tras el pedido sin cambios, admiten desistimiento durante 14 días naturales desde la entrega, sin dar motivos; que las piezas hechas según las especificaciones de la clienta o claramente personalizadas quedan excluidas; cómo comunicarlo, con un modelo de formulario; que la pieza se devuelve en los 14 días siguientes al aviso; que el reembolso, incluido el envío ordinario de ida, se hace en 14 días desde el aviso y puede retenerse hasta recibir la pieza o la prueba de su envío; y que la clienta solo responde de la pérdida de valor por una manipulación mayor que la necesaria para examinarla.

#### Scenario: Who can withdraw
- **WHEN** se lee el apartado de desistimiento
- **THEN** distingue las piezas personalizadas de las no personalizadas, incluidas las fabricadas tras el pedido sin cambios

#### Scenario: How to withdraw
- **WHEN** la visitante quiere desistir
- **THEN** encuentra un modelo de formulario y un enlace a `/contacto`, aunque el correo siga pendiente

### Requirement: Transit damage does not limit legal rights
La página SHALL pedir que un daño en el transporte se avise dentro del plazo del conjunto de datos, con fotografías, SHALL ofrecer en ese apartado un enlace a `/contacto` para avisar, y SHALL decir en el mismo apartado que no avisar en ese plazo no quita la garantía legal de conformidad de tres años. Los gastos de devolver una pieza dañada o defectuosa NO SHALL atribuirse a la clienta.

#### Scenario: The notice is a request
- **WHEN** se lee el apartado de daños
- **THEN** el plazo se presenta como una petición y la garantía legal se menciona a continuación

#### Scenario: How to report it
- **WHEN** la visitante quiere avisar de un daño
- **THEN** encuentra en el apartado un enlace a `/contacto`, aunque el correo y el plazo sigan pendientes

### Requirement: Shipping uses the shop data
La página SHALL indicar la tarifa peninsular, el importe de envío gratuito y los municipios de entrega en mano gratuita desde los mismos datos que el carrito, con el formato de moneda del idioma activo.

#### Scenario: Same figures as the cart
- **WHEN** cambia la tarifa en los datos
- **THEN** la página muestra la nueva sin cambiar texto traducido

### Requirement: The page makes no unconfirmed claims
La página NO SHALL prometer plazos de entrega, reparación, reposición, seguimiento ni materiales de embalaje, ni ofrecer una descarga.

#### Scenario: No promises
- **WHEN** se inspecciona su texto
- **THEN** no aparece ninguna de esas promesas ni un control de descarga

### Requirement: The page is usable and readable
La página SHALL poder recorrerse con teclado con foco visible, no desbordar a 390 px ni a 320 px, y mantener contraste de al menos 4,5:1 en todo su texto.

#### Scenario: Narrow screen
- **WHEN** la ventana mide 320 px
- **THEN** no hay desplazamiento horizontal
