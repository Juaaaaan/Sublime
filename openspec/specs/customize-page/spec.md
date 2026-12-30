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

`/personaliza` SHALL tener exactamente un encabezado de primer nivel, y todo su texto SHALL estar en el idioma activo del sitio. NO SHALL dejar ningún texto visible escrito en el marcado sin pasar por la traducción. Única excepción: el nombre original en inglés de cada pigmento, que acompaña al traducido como referencia, también en el mensaje.

#### Scenario: A single top-level heading
- **WHEN** se carga la página
- **THEN** contiene un único encabezado de primer nivel, que nombra la página

#### Scenario: The page follows the language
- **WHEN** la visitante cambia de idioma
- **THEN** cada texto visible, incluidos las etiquetas, las categorías, los errores, el texto alternativo de la foto y las frases del borrador de WhatsApp, pasa al nuevo idioma

### Requirement: The visitor chooses a category

La página SHALL ofrecer dos categorías, joyería y accesorios, como grupo de opciones excluyentes con etiqueta visible y una marcada de entrada, elegible con ratón, táctil y flechas. NO SHALL ofrecer tote bags, y SHALL enlazar a `/tote-bags` para quien las busque.

#### Scenario: A category is preselected
- **WHEN** se carga la página
- **THEN** está marcada joyería, y el estado marcado se distingue por algo más que el color

#### Scenario: Choosing with the keyboard
- **WHEN** se enfoca el grupo y se pulsan las flechas
- **THEN** la selección cambia a la categoría adyacente, el foco la acompaña y se anuncia como grupo de radios

#### Scenario: Touch target
- **WHEN** se mide cada opción en pantalla estrecha
- **THEN** su área activable mide al menos 44px en las dos dimensiones

### Requirement: Sending opens WhatsApp with the message written

Al enviar un formulario válido, la página SHALL abrir WhatsApp al número de la tienda, tomado de la configuración, con un mensaje en el idioma activo que incluya categoría, pieza, fornitura, color, nombre y, si se escribieron, teléfono e idea. En el área de texto, Intro escribe un salto de línea y no envía.

#### Scenario: A valid submission
- **WHEN** se envía el formulario válido
- **THEN** el mensaje contiene las elecciones por su nombre traducido y se descodifica sin pérdida aunque haya `&`, `#`, acentos o saltos de línea

#### Scenario: An invalid submission opens nothing
- **WHEN** se pulsa enviar con el formulario inválido
- **THEN** no se abre ningún destino

### Requirement: The form comes first on narrow screens

En pantalla estrecha la página SHALL mostrar el formulario antes que la columna lateral. En escritorio SHALL tener dos columnas: foto y resumen a la izquierda (5 de 12), formulario a la derecha (7 de 12). La columna lateral NO SHALL contener controles enfocables.

#### Scenario: Narrow screens put the form first
- **WHEN** se carga en una pantalla estrecha
- **THEN** el formulario aparece antes en orden de lectura, tabulación y visual

#### Scenario: Desktop keeps the two columns
- **WHEN** se carga en escritorio
- **THEN** la columna lateral ocupa 5 columnas a la izquierda y el formulario 7, desde la misma fila

#### Scenario: The side column has no controls
- **WHEN** se inspecciona la columna lateral
- **THEN** no contiene enlaces, botones ni campos

### Requirement: The page never claims a message was sent

Tras el envío la página SHALL decir que **ha intentado** abrir WhatsApp, dar un enlace por si no se abrió, y decir que **la consulta llega cuando se pulsa enviar allí**. NO SHALL afirmar en ningún momento que el mensaje o el encargo se ha enviado, recibido, entregado o iniciado, porque la página no puede saberlo. El formulario NO SHALL vaciarse.

#### Scenario: After submitting
- **WHEN** se ha intentado abrir WhatsApp tras el envío
- **THEN** la página muestra un aviso que dice que lo ha intentado, ofrece el enlace para abrirlo de nuevo y explica el siguiente paso, el aviso se anuncia a tecnologías de asistencia, y el formulario conserva lo escrito

#### Scenario: No false confirmation
- **WHEN** se inspecciona cualquier texto que la página muestra tras el envío, incluida la etiqueta del botón y el aviso previo
- **THEN** ninguno afirma que el mensaje ya ha sido enviado, recibido, entregado o que el diseño ya ha comenzado

#### Scenario: Changing the form after sending
- **WHEN** tras el envío la persona cambia cualquier campo o elección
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

La página NO SHALL almacenar ni transmitir a ningún servicio, salvo la conversación de WhatsApp que abre la propia persona, nada de lo escrito o elegido, incluidos nombre y teléfono, y SHALL decirlo junto al botón. La política de privacidad SHALL nombrar los datos que pide el formulario.

#### Scenario: No data leaves the page by itself
- **WHEN** se envía un formulario válido
- **THEN** la única salida es la URL de WhatsApp, sin peticiones de red ni escrituras en el navegador

#### Scenario: The statement is visible
- **WHEN** se carga la página
- **THEN** junto al botón se explica que se abre WhatsApp y que la web no guarda los datos

#### Scenario: Privacy policy
- **WHEN** se abre `/politica-de-privacidad`
- **THEN** el apartado del encargo nombra nombre, teléfono, idea y elecciones

### Requirement: The page is operable and legible

Todo control SHALL recorrerse con Tab en orden coherente con el visual y con foco visible; los textos SHALL tener 4,5:1 y el límite de cada control 3:1; la página SHALL funcionar a 320px e hidratarse sin avisos.

#### Scenario: Keyboard only
- **WHEN** se recorre con Tab
- **THEN** categoría, pieza, fornitura, color, nombre, teléfono, idea, botón y enlaces reciben el foco en ese orden, y cada grupo de opciones es una sola parada

#### Scenario: Control boundaries are visible
- **WHEN** se mide el borde de una opción sin marcar, incluida una muestra de color claro o transparente
- **THEN** alcanza 3:1 contra su fondo

#### Scenario: Hydration
- **WHEN** el navegador hidrata la página
- **THEN** no hay avisos de hidratación ni errores de consola propios

### Requirement: The photo is a placeholder, honestly described

Mientras no haya fotografía real (D8), la imagen SHALL ser un fichero del repositorio con texto alternativo que describa lo que muestra de verdad, cargada con optimización de imagen y dimensiones declaradas, sin imágenes remotas.

#### Scenario: No remote image
- **WHEN** se inspecciona la página
- **THEN** ninguna imagen proviene de un servidor externo y todas declaran ancho y alto

### Requirement: The visitor says who they are and, if they wish, what they imagine

La página SHALL pedir el nombre, obligatorio, y ofrecer teléfono e idea, opcionales, todos con etiqueta visible y longitud máxima. Un teléfono escrito SHALL tener entre 9 y 15 cifras.

#### Scenario: Missing name
- **WHEN** se intenta enviar sin nombre o solo con espacios
- **THEN** no se envía, el error aparece asociado al campo y el foco pasa a él

#### Scenario: Optional fields
- **WHEN** se envía solo con el nombre
- **THEN** se abre WhatsApp y el mensaje no lleva líneas vacías de teléfono ni idea

#### Scenario: The message cannot overflow the link
- **WHEN** se escribe el máximo en todos los campos
- **THEN** el enlace de WhatsApp se genera completo

### Requirement: The visitor chooses piece, finish and colour

La página SHALL ofrecer como grupos de radios: la pieza según la categoría (joyería: pendientes, colgantes, choker, pulseras, earcuff, tocados y diadema; accesorios: llavero), la fornitura (dorada o plateada) y el color (transparente, por defecto, o uno de 30 pigmentos agrupados en verdes, azules y morados, rosas y rojos, amarillos a marrones, y platas a negros). Cada color SHALL identificarse por su nombre, no solo por la muestra, y la página SHALL advertir de que las muestras son orientativas. 18 colores SHALL estar plegados tras un botón.

#### Scenario: Changing category
- **WHEN** se pasa de joyería a accesorios
- **THEN** la pieza pasa a llavero y no queda marcada ninguna pieza de joyería

#### Scenario: Folded colours
- **WHEN** se elige un color plegado y se vuelven a plegar
- **THEN** el color elegido sigue visible en el resumen y en el mensaje

### Requirement: The order summary follows the choices

La página SHALL mostrar un resumen con categoría, pieza, fornitura y color que cambia con cada elección, sin plazos ni precios.

#### Scenario: Live summary
- **WHEN** se elige plateado y un color
- **THEN** el resumen los muestra por su nombre en el idioma activo

### Requirement: Pieces with their own models show the model photo

Las piezas con modelos propios (choker: Astral, Caramelo y Ámbar; earcuff: Nyx) SHALL ofrecer un grupo de opciones «modelo», con el primero marcado, y la foto SHALL ser la del modelo marcado, con un aviso de que la fornitura y el color pueden variar. El modelo SHALL aparecer en el resumen y en el borrador de WhatsApp. El resto de piezas NO SHALL mostrar el grupo ni la línea.

#### Scenario: Choosing a choker
- **WHEN** se elige «Choker»
- **THEN** se ofrecen los tres modelos, queda marcado Astral y se muestra su foto

#### Scenario: Choosing the earcuff
- **WHEN** se elige «Earcuff»
- **THEN** se muestra la foto de Nyx

#### Scenario: Piece without models
- **WHEN** se vuelve a una pieza sin modelos
- **THEN** desaparecen el grupo de modelos, la línea del resumen y la del borrador
