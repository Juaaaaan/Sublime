# workshops-page Specification

## Purpose
Define el comportamiento observable de la página de talleres: qué talleres se presentan y desde dónde salen, cómo se pide una reserva, qué se le promete a la persona y qué no, de modo que ninguna consulta se dé por enviada sin estarlo y ningún dato de servicio se afirme sin confirmar.

## Requirements

### Requirement: The page exists and is reachable

`/talleres` SHALL servir la página de talleres, y la navegación del sitio SHALL ofrecer un enlace «Talleres» que lleve a ella. La página SHALL tener título y descripción propios.

#### Scenario: Visiting the route
- **WHEN** se solicita `/talleres`
- **THEN** se sirve la página de talleres y no la portada

#### Scenario: The navigation links to it
- **WHEN** se inspeccionan la cabecera y el pie
- **THEN** cada uno contiene un enlace a `/talleres` con texto traducido, y el de la cabecera se marca como actual cuando la persona está en la página

### Requirement: The page has one top-level heading and an unbroken hierarchy

`/talleres` SHALL tener exactamente un encabezado de primer nivel. Cada sección SHALL abrirse con un encabezado de segundo nivel y los títulos de tarjetas y pilares SHALL ser de tercer nivel. NO SHALL saltarse niveles.

#### Scenario: A single h1
- **WHEN** se carga la página
- **THEN** contiene un único `h1` que nombra la página

#### Scenario: No skipped levels
- **WHEN** se recorren los encabezados en orden de documento
- **THEN** ninguno es más de un nivel más profundo que el anterior

### Requirement: Workshops come from one typed data source

Los talleres que presenta la página SHALL salir de una única constante tipada. Añadir, quitar o reordenar un taller SHALL no exigir tocar la plantilla, y el desplegable de talleres del formulario SHALL derivarse de la misma constante.

#### Scenario: Cards match the data
- **WHEN** la constante contiene N talleres
- **THEN** la página muestra N tarjetas, en el orden de la constante, y el desplegable del formulario ofrece esos N talleres más una opción de experiencia personalizada

#### Scenario: Stable identifiers
- **WHEN** se inspecciona la constante
- **THEN** cada taller tiene un identificador único y una clave de traducción por cada uno de sus textos

### Requirement: The page states no unconfirmed fact

La página NO SHALL mostrar un precio, una fecha, un número de plazas o de personas, una ciudad o dirección, un plazo de respuesta ni ninguna otra promesa de servicio que la clienta no haya confirmado. NO SHALL enlazar ningún fichero descargable que no exista. Mientras la decisión de precios, fechas y aforo esté abierta, esos datos SHALL ausentarse del marcado, no mostrarse como cifras de relleno.

#### Scenario: No prices or figures
- **WHEN** se inspecciona el texto visible de la página, en los dos idiomas
- **THEN** no contiene ningún símbolo ni código de moneda, ningún número de personas o de plazas, ningún plazo de respuesta ni el nombre de una ciudad

#### Scenario: No dossier
- **WHEN** se inspeccionan los enlaces y botones de la página
- **THEN** ninguno ofrece descargar un fichero ni usa el atributo `download`

### Requirement: Workshop details are fully readable

Cada tarjeta SHALL mostrar completos su título, su descripción y las filas de duración, nivel y material incluido. Ninguna línea SHALL recortarse con puntos suspensivos, ni a 320px de ancho ni con el texto ampliado al 200 %.

#### Scenario: Long text wraps
- **WHEN** el material incluido es más largo que el ancho de la tarjeta
- **THEN** el texto continúa en la línea siguiente y ninguna parte queda oculta

### Requirement: Each card leads to the reservation with the workshop chosen

Cada tarjeta SHALL ofrecer un botón que lleve a la persona al formulario con ese taller ya elegido. El botón SHALL tener un nombre accesible que lo distinga de los otros dos, y activarlo SHALL mover el foco al formulario, no solo desplazar la vista.

#### Scenario: Reserving from a card
- **WHEN** se activa el botón de una tarjeta, con ratón o con teclado
- **THEN** el desplegable de talleres del formulario muestra ese taller, y el foco queda dentro del formulario

#### Scenario: Distinguishable buttons
- **WHEN** un lector de pantalla enumera los botones de las tarjetas
- **THEN** cada uno incluye el nombre de su taller y su texto visible es la primera parte de su nombre accesible

### Requirement: The reservation form asks for what the shop needs

El formulario SHALL pedir taller (conjunto cerrado), modalidad (conjunto cerrado), número de personas, nombre y un campo libre para fecha deseada o comentarios. El formulario NO SHALL pedir correo, ni obligatorio ni opcional (decisión O-1: la conversación ocurre en WhatsApp). Cada campo SHALL tener una etiqueta visible asociada y SHALL transmitir que es obligatorio a tecnologías de asistencia. El número de personas SHALL ser un entero positivo con un tope técnico que no se presente como aforo.

#### Scenario: Labelled and required
- **WHEN** se inspecciona el formulario
- **THEN** cada campo tiene su etiqueta, y los obligatorios lo indican a tecnologías de asistencia y no solo con un símbolo

#### Scenario: Invalid number of people
- **WHEN** el número de personas está vacío, es cero, negativo, decimal o supera el tope
- **THEN** no se envía y el campo muestra un error específico

### Requirement: Invalid input is explained and stops the submission

El formulario NO SHALL enviarse mientras algún campo sea inválido. Cada error SHALL mostrarse junto a su campo y asociarse a él, y el foco SHALL pasar al primer campo inválido.

#### Scenario: Submitting an incomplete form
- **WHEN** se pulsa enviar con campos obligatorios vacíos, incluidos los que solo contienen espacios
- **THEN** no se abre ningún destino de envío, cada campo inválido muestra su error y el foco pasa al primero

### Requirement: Sending opens WhatsApp with the message written

Al enviar un formulario válido, la página SHALL abrir WhatsApp dirigido al número de la tienda con un mensaje que incluya taller, modalidad, personas, nombre y el texto libre. El número SHALL salir de la configuración de la tienda, nunca del diseño ni de un valor escrito en la página. El mensaje SHALL estar en el idioma activo.

#### Scenario: A valid submission
- **WHEN** se envía el formulario completo y válido
- **THEN** se abre una conversación de WhatsApp con el número de la tienda y un mensaje que contiene los cinco datos introducidos, bien codificados aunque incluyan `&`, `#`, acentos o saltos de línea

#### Scenario: The message cannot overflow the link
- **WHEN** la persona escribe más de lo que un enlace admite
- **THEN** el campo limita su longitud y lo indica

### Requirement: The page never claims a message was sent

Tras el envío la página SHALL decir que **ha intentado** abrir WhatsApp, ofrecer un enlace para abrirlo de nuevo y decir que la consulta llega cuando se pulsa enviar allí. NO SHALL afirmar que WhatsApp se abrió, ni en ningún momento que el mensaje se ha enviado, recibido o entregado, ni que se ha reservado plaza. El aviso SHALL anunciarse a tecnologías de asistencia y el formulario SHALL conservar lo escrito.

#### Scenario: After submitting
- **WHEN** se ha intentado abrir WhatsApp tras el envío
- **THEN** la página muestra un aviso que dice que lo ha intentado, con el enlace para reintentar y el siguiente paso, y el aviso se anuncia sin mover el foco

#### Scenario: No false confirmation
- **WHEN** se inspecciona cualquier texto que la página muestra tras el envío, en los dos idiomas
- **THEN** ninguno afirma que el mensaje o la reserva ya se han enviado, recibido, entregado, confirmado o hecho

### Requirement: Nothing is reserved without talking

La página SHALL avisar, junto al formulario y antes del botón de enviar, de que enviar la solicitud no reserva plaza hasta que se hable y se confirme.

#### Scenario: The notice precedes the button
- **WHEN** se carga la página
- **THEN** el aviso es visible sin interacción previa y aparece antes del botón de enviar en el orden del documento

### Requirement: The page does not keep what people write

La página NO SHALL almacenar ni transmitir a ningún servicio propio o de terceros —salvo la conversación de WhatsApp que abre la propia persona— el nombre ni el texto escrito, y SHALL decirlo junto al botón de enviar.

#### Scenario: No data leaves by itself
- **WHEN** se envía un formulario válido
- **THEN** la única salida de datos es la URL de WhatsApp abierta en el navegador de la persona, sin ninguna petición de red con esos datos a otro destino

### Requirement: The page uses the shop's real contact details

Los enlaces directos de WhatsApp y de correo SHALL usar el número y la dirección configurados para la tienda. NO SHALL usar ningún dato de contacto que aparezca solo en el diseño.

#### Scenario: Direct links
- **WHEN** se activa el enlace de WhatsApp o el de correo
- **THEN** llevan al número y a la dirección de la configuración de la tienda, y ningún `href` contiene `hello@sublimecraftart.com` ni un `wa.me/` sin número

### Requirement: Questions open and close without a pointer

Las preguntas frecuentes SHALL poder abrirse y cerrarse con teclado, anunciar su estado a tecnologías de asistencia y mostrar un indicador de foco visible. Cada resumen SHALL medir al menos 44px de alto.

#### Scenario: Keyboard toggling
- **WHEN** se enfoca una pregunta y se pulsa Intro o Espacio
- **THEN** su respuesta se muestra u oculta y el estado queda expuesto

### Requirement: Light text on the dark section meets contrast

Todo texto de la sección oscura SHALL tener al menos 4,5:1 de contraste con su fondo calculado y todo límite de control al menos 3:1. Los colores decorativos que no lo alcanzan SHALL usarse solo en elementos no textuales.

#### Scenario: Computed contrast
- **WHEN** se calcula el contraste de cada par de texto y fondo de la sección oscura a partir de los colores computados
- **THEN** ninguno queda por debajo de 4,5:1

### Requirement: Decoration does not reach assistive technology

Los iconos y los marcos de imagen de relleno SHALL ser decorativos y estar ocultos a tecnologías de asistencia, y ningún significado SHALL depender solo de un icono. Una tarjeta con foto real SHALL mostrarla con `NgOptimizedImage` y texto alternativo traducido; una sin foto conserva el marco de relleno.

#### Scenario: Icons are hidden
- **WHEN** se inspeccionan los iconos de la página
- **THEN** todos llevan `aria-hidden="true"` y ninguno es el único portador de un texto

#### Scenario: Photo and filler
- **WHEN** se carga la página
- **THEN** la tarjeta de tote bags tiene una imagen con alternativo y las otras dos un marco oculto

### Requirement: The page follows the language and prerenders cleanly

Todo el texto visible SHALL estar en el idioma activo, sin cadenas escritas en el marcado, y los dos idiomas SHALL tener el mismo conjunto de claves. La página SHALL generarse en el servidor con su contenido completo y SHALL hidratarse sin avisos de discrepancia ni errores de consola.

#### Scenario: Language switch
- **WHEN** la visitante cambia de idioma
- **THEN** cada texto visible, incluidos etiquetas, errores, opciones, textos alternativos, el borrador del mensaje y las preguntas frecuentes, pasa al nuevo idioma

#### Scenario: Server-rendered content
- **WHEN** se solicita `/talleres` al servidor
- **THEN** la respuesta contiene el formulario y su texto, no el documento de arranque del cliente

#### Scenario: Hydration
- **WHEN** el navegador hidrata la página
- **THEN** no se registra ningún aviso de hidratación ni error de consola propio de la página

### Requirement: Everything operable without a pointer

Todos los controles de la página SHALL poder alcanzarse y accionarse con teclado, en un orden coherente con el visual y con indicador de foco visible, y el formulario SHALL poder enviarse con Intro desde sus campos de una sola línea.

#### Scenario: Keyboard only
- **WHEN** se recorre la página con Tab
- **THEN** los botones de las tarjetas, el botón de la banda, los campos, el botón de envío, los enlaces directos y las preguntas reciben el foco en orden, con indicador visible
