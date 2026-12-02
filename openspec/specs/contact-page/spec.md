# contact-page Specification

## Purpose
Define el comportamiento observable de la página de contacto: cómo una persona escribe a la tienda, qué se le pide, qué se le promete y qué no, de modo que ninguna consulta se dé por enviada sin estarlo.

## Requirements

### Requirement: The page has one heading and one language

`/contacto` SHALL tener exactamente un encabezado de primer nivel, y todo su texto SHALL estar en el idioma activo del sitio. NO SHALL mezclar idiomas, y NO SHALL dejar ningún texto visible escrito en el marcado sin pasar por la traducción.

#### Scenario: A single top-level heading
- **WHEN** se carga la página
- **THEN** contiene un único encabezado de primer nivel, que nombra la página

#### Scenario: The page follows the language
- **WHEN** la visitante cambia de idioma
- **THEN** cada texto visible de la página, incluidos las etiquetas, los mensajes de error, las opciones del asunto y los textos alternativos, pasa al nuevo idioma

### Requirement: The form asks for what the shop needs

La página SHALL ofrecer un formulario con nombre, correo electrónico, teléfono, asunto y mensaje. El teléfono SHALL ser obligatorio, igual que el resto de campos. El asunto SHALL elegirse entre un conjunto cerrado de opciones.

#### Scenario: Every field is labelled and marked as required
- **WHEN** se inspecciona el formulario
- **THEN** cada campo tiene una etiqueta visible asociada a él, y el hecho de que es obligatorio se transmite también a tecnologías de asistencia, no solo con un símbolo

#### Scenario: The phone is mandatory
- **WHEN** se intenta enviar el formulario con el teléfono vacío
- **THEN** no se envía y se indica que el teléfono es obligatorio

### Requirement: Invalid input is explained and stops the submission

El formulario NO SHALL enviarse mientras algún campo sea inválido. Cada error SHALL mostrarse junto a su campo, en lenguaje claro, y SHALL estar asociado a él para tecnologías de asistencia.

#### Scenario: Submitting an incomplete form
- **WHEN** se pulsa enviar con campos vacíos
- **THEN** no se abre ningún destino de envío, cada campo inválido muestra su error, y el foco pasa al primero de ellos

#### Scenario: Malformed email
- **WHEN** el correo no tiene forma de dirección de correo
- **THEN** el campo muestra un error específico de correo y no se envía

#### Scenario: A phone number written the way people write them
- **WHEN** el teléfono contiene dígitos con espacios o un prefijo internacional con `+`
- **THEN** se acepta; y cuando contiene letras o tiene demasiados pocos dígitos, se rechaza con un error de teléfono

### Requirement: Sending opens WhatsApp with the message written

Al enviar un formulario válido, la página SHALL abrir WhatsApp dirigido al número de la tienda con un mensaje que incluya el nombre, el correo, el teléfono, el asunto y el texto de la persona. El número SHALL salir de la configuración de la tienda, nunca de un valor escrito en la página ni del diseño.

#### Scenario: A valid submission
- **WHEN** se envía el formulario completo y válido
- **THEN** se abre una conversación de WhatsApp con el número de la tienda y un mensaje que contiene los cinco datos introducidos

#### Scenario: The message cannot overflow the link
- **WHEN** la persona escribe un mensaje más largo de lo que un enlace de WhatsApp admite
- **THEN** el campo limita su longitud y lo indica, en lugar de generar un enlace que se corte o falle

### Requirement: The page never claims a message was sent

Tras el envío la página SHALL decir que **ha intentado** abrir WhatsApp, dar un enlace por si no se abrió, y decir que **la consulta llega cuando se pulsa enviar allí**. NO SHALL afirmar que WhatsApp se abrió: con `noopener` la página no puede saberlo, y un bloqueador de ventanas lo haría falso. NO SHALL afirmar en ningún momento que el mensaje se ha enviado, recibido o entregado, porque la página no puede saberlo.

#### Scenario: After submitting
- **WHEN** se ha intentado abrir WhatsApp tras el envío
- **THEN** la página muestra un aviso que dice que lo ha intentado, ofrece el enlace para abrirlo de nuevo y explica el siguiente paso, y el aviso se anuncia a tecnologías de asistencia

#### Scenario: No false confirmation
- **WHEN** se inspecciona cualquier texto que la página muestra tras el envío
- **THEN** ninguno afirma que el mensaje ya ha sido enviado, recibido o entregado

### Requirement: Nothing is formalised without talking

La página SHALL avisar, junto al formulario y antes del botón de enviar, de que la consulta o el encargo no queda formalizado hasta que se hable personalmente y se confirme todo.

#### Scenario: The notice is visible before sending
- **WHEN** se carga la página
- **THEN** el aviso está visible junto al botón de enviar, sin necesidad de interacción previa

### Requirement: The page uses the shop's real contact details

Los enlaces directos de WhatsApp y de correo SHALL usar el número y la dirección configurados para la tienda. NO SHALL usar ningún dato de contacto que aparezca solo en el diseño.

#### Scenario: Direct links
- **WHEN** se activa el enlace de WhatsApp o el de correo
- **THEN** llevan al número y a la dirección de la configuración de la tienda

### Requirement: The page makes no unconfirmed claims

La página NO SHALL afirmar una ubicación del estudio, un plazo de respuesta, un horario ni ninguna otra promesa de servicio que la clienta no haya confirmado.

#### Scenario: No studio location
- **WHEN** se inspecciona el texto de la página
- **THEN** no nombra ninguna ciudad ni dirección del estudio mientras la clienta no las confirme

### Requirement: The page works without a pointer

Todos los controles de la página SHALL poder alcanzarse y accionarse con el teclado, y el formulario SHALL poder enviarse con la tecla Intro desde sus campos de una sola línea.

#### Scenario: Keyboard only
- **WHEN** se recorre la página con Tab
- **THEN** cada campo, el botón de enviar y cada enlace directo reciben el foco en un orden coherente con el visual, con un indicador de foco visible

### Requirement: The page prerenders and hydrates cleanly

La página SHALL generarse en el servidor con su contenido completo y SHALL hidratarse en el navegador sin avisos de discrepancia ni errores de consola.

#### Scenario: Server-rendered content
- **WHEN** se solicita `/contacto` al servidor
- **THEN** la respuesta contiene el formulario y su texto, no el documento de arranque del cliente

#### Scenario: Hydration
- **WHEN** el navegador hidrata la página
- **THEN** no se registra ningún aviso de hidratación ni error de consola propio de la página

### Requirement: The page does not keep what people write

La página NO SHALL almacenar ni transmitir a ningún servicio propio o de terceros —salvo la conversación de WhatsApp que abre la propia persona— el nombre, el correo, el teléfono ni el mensaje. Mientras eso sea así, SHALL decirlo junto al botón de enviar.

#### Scenario: No data leaves the page by itself
- **WHEN** se envía un formulario válido
- **THEN** la única salida de datos es la URL de WhatsApp que se abre en el navegador de la persona, y no se realiza ninguna petición de red con esos datos a ningún otro destino

#### Scenario: The statement is visible
- **WHEN** se carga la página
- **THEN** junto al botón de enviar hay una frase que explica que se abre WhatsApp con el mensaje y que la web no guarda los datos
