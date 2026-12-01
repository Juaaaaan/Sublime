# customize-page Specification

## Purpose
Define el comportamiento observable de `/personaliza`: cómo una persona describe la pieza que quiere, qué se le pide, qué se le promete y qué no, de modo que ningún encargo se dé por enviado ni por formalizado sin estarlo.

## Requirements

### Requirement: The customize page exists and is reachable

El sitio SHALL servir `/personaliza` con su contenido completo en el servidor, con título y descripción propios para buscadores, y SHALL enlazarla desde la navegación principal y el pie.

#### Scenario: Server-rendered page
- **WHEN** se solicita `/personaliza` al servidor
- **THEN** la respuesta contiene el cuestionario y su texto, no el documento de arranque del cliente

#### Scenario: Linked from the navigation
- **WHEN** se carga cualquier página
- **THEN** la navegación principal y el pie ofrecen un enlace a `/personaliza` con su etiqueta traducida

### Requirement: The page has one heading and one language

`/personaliza` SHALL tener exactamente un encabezado de primer nivel, y todo su texto SHALL estar en el idioma activo del sitio. NO SHALL dejar ningún texto visible escrito en el marcado sin pasar por la traducción.

#### Scenario: A single top-level heading
- **WHEN** se carga la página
- **THEN** contiene un único encabezado de primer nivel, que nombra la página

#### Scenario: The page follows the language
- **WHEN** la visitante cambia de idioma
- **THEN** cada texto visible, incluidos las etiquetas, las categorías, los errores, el texto alternativo de la foto y las frases del borrador de WhatsApp, pasa al nuevo idioma

### Requirement: The visitor chooses a category

La página SHALL ofrecer una lista cerrada de categorías como grupo de opciones excluyentes, con una etiqueta de grupo visible, **una categoría marcada de entrada**, y SHALL poder elegirse con ratón, con táctil y con las flechas del teclado.

#### Scenario: A category is preselected
- **WHEN** se carga la página
- **THEN** exactamente una categoría está marcada, y el estado marcado se distingue por algo más que el color

#### Scenario: Choosing with the keyboard
- **WHEN** se enfoca el grupo y se pulsan las flechas
- **THEN** la selección cambia a la categoría adyacente, el foco la acompaña y se anuncia a tecnologías de asistencia como un grupo de radios

#### Scenario: Touch target
- **WHEN** se mide cada tarjeta de categoría en pantalla estrecha
- **THEN** su área activable mide al menos 44px en las dos dimensiones

### Requirement: The visitor describes what they want

La página SHALL pedir una descripción libre, obligatoria, con etiqueta visible, indicación de obligatorio transmitida a tecnologías de asistencia, y una longitud máxima indicada para que el enlace de WhatsApp no se corte.

#### Scenario: Empty or blank description
- **WHEN** se intenta enviar con la descripción vacía o solo con espacios
- **THEN** no se envía, se muestra un error junto al campo, asociado a él, y el foco pasa al campo

#### Scenario: The message cannot overflow the link
- **WHEN** la persona escribe más de lo que un enlace de WhatsApp admite
- **THEN** el campo limita su longitud y lo indica, en lugar de generar un enlace que se corte o falle

### Requirement: Sending opens WhatsApp with the message written

Al enviar un formulario válido, la página SHALL abrir WhatsApp dirigido al número de la tienda con un mensaje que incluya la categoría elegida (la etiqueta traducida, no la clave interna) y la descripción. El número SHALL salir de la configuración de la tienda, nunca de un valor escrito en la página ni del diseño. Pulsar Intro no cambia esto en un campo de una sola línea; en el área de texto, Intro escribe un salto de línea y no envía.

#### Scenario: A valid submission
- **WHEN** se envía el formulario válido
- **THEN** se abre una conversación de WhatsApp con el número de la tienda y un mensaje que contiene la categoría y la descripción introducidas, descodificables sin pérdida aunque contengan `&`, `#`, acentos o saltos de línea

#### Scenario: An invalid submission opens nothing
- **WHEN** se pulsa enviar con el formulario inválido
- **THEN** no se abre ningún destino de envío

### Requirement: The form comes first on narrow screens

Por debajo del punto de ruptura de escritorio la página SHALL mostrar el formulario antes que la foto y la tarjeta de proceso, y en escritorio SHALL conservar la rejilla de dos columnas con la foto y la tarjeta a la izquierda (5 de 12) y el formulario a la derecha (7 de 12). La columna lateral NO SHALL contener ningún control enfocable, de modo que el orden de tabulación coincida con el visual en cualquier ancho.

#### Scenario: Narrow screens put the form first
- **WHEN** se carga la página en una pantalla estrecha
- **THEN** el formulario aparece antes que la foto y la tarjeta de proceso, en el orden de lectura, de tabulación y visual, y queda visible en la primera pantalla

#### Scenario: Desktop keeps the two columns
- **WHEN** se carga la página en una pantalla de escritorio
- **THEN** la foto y la tarjeta de proceso ocupan 5 columnas a la izquierda, el formulario 7 a la derecha y ambos arrancan en la misma fila

#### Scenario: The side column has no controls
- **WHEN** se inspecciona la columna lateral
- **THEN** no contiene enlaces, botones ni campos enfocables

### Requirement: The page never claims a message was sent

Tras el envío la página SHALL decir que **ha intentado** abrir WhatsApp, dar un enlace por si no se abrió, y decir que **la consulta llega cuando se pulsa enviar allí**. NO SHALL afirmar en ningún momento que el mensaje o el encargo se ha enviado, recibido, entregado o iniciado, porque la página no puede saberlo. El formulario NO SHALL vaciarse.

#### Scenario: After submitting
- **WHEN** se ha intentado abrir WhatsApp tras el envío
- **THEN** la página muestra un aviso que dice que lo ha intentado, ofrece el enlace para abrirlo de nuevo y explica el siguiente paso, el aviso se anuncia a tecnologías de asistencia, y el formulario conserva lo escrito

#### Scenario: No false confirmation
- **WHEN** se inspecciona cualquier texto que la página muestra tras el envío, incluida la etiqueta del botón y el aviso previo
- **THEN** ninguno afirma que el mensaje ya ha sido enviado, recibido, entregado o que el diseño ya ha comenzado

#### Scenario: Changing the form after sending
- **WHEN** tras el envío la persona cambia la categoría o la descripción
- **THEN** el aviso de envío y el enlace para abrir WhatsApp de nuevo desaparecen, de modo que ese enlace nunca reabre un borrador distinto de lo que muestra el formulario

#### Scenario: The panel is brought into view after sending
- **WHEN** se ha intentado abrir WhatsApp y el aviso de envío queda fuera de la pantalla
- **THEN** la página lo desplaza a la vista sin animación, respetando la preferencia de movimiento reducido, y el foco no se mueve del control que lo tenía

### Requirement: Nothing is formalised without talking

La página SHALL avisar, junto al botón y **antes** de él en el orden del documento, de que el encargo no queda formalizado hasta que se hable personalmente y se confirme todo.

#### Scenario: The notice is visible before sending
- **WHEN** se carga la página
- **THEN** el aviso está visible, sin interacción previa, y precede al botón de enviar en el orden de lectura y de tabulación

### Requirement: The page does not keep what people write

La página NO SHALL almacenar ni transmitir a ningún servicio propio o de terceros —salvo la conversación de WhatsApp que abre la propia persona— la categoría ni la descripción. Mientras eso sea así, SHALL decirlo junto al botón de enviar.

#### Scenario: No data leaves the page by itself
- **WHEN** se envía un formulario válido
- **THEN** la única salida de datos es la URL de WhatsApp que se abre en el navegador de la persona, y no se realiza ninguna petición de red con esos datos a ningún otro destino

#### Scenario: The statement is visible
- **WHEN** se carga la página
- **THEN** junto al botón hay una frase que explica que se abre WhatsApp con el mensaje y que la web no guarda los datos

### Requirement: The page is operable and legible

Todo control SHALL poder recorrerse con Tab en un orden coherente con el visual, con un indicador de foco visible; los textos SHALL tener al menos 4,5:1 de contraste y el límite de cada control al menos 3:1; y la página SHALL hidratarse sin avisos ni errores de consola.

#### Scenario: Keyboard only
- **WHEN** se recorre la página con Tab
- **THEN** el grupo de categorías, la descripción, el botón y los enlaces reciben el foco en ese orden, y el enlace de reserva del panel es alcanzable tras enviar

#### Scenario: Control boundaries are visible
- **WHEN** se mide el borde de una tarjeta de categoría sin marcar y el del área de texto
- **THEN** cada uno alcanza 3:1 contra su fondo

#### Scenario: Hydration
- **WHEN** el navegador hidrata la página
- **THEN** no se registra ningún aviso de hidratación ni error de consola propio de la página

### Requirement: The photo is a placeholder, honestly described

Mientras no haya fotografía real (D8), la imagen SHALL ser un fichero del repositorio con texto alternativo que describa lo que muestra de verdad, cargada con optimización de imagen y dimensiones declaradas, sin imágenes remotas.

#### Scenario: No remote image
- **WHEN** se inspecciona la página
- **THEN** ninguna imagen proviene de un servidor externo y todas declaran ancho y alto
