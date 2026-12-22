# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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

## REMOVED Requirements

### Requirement: The visitor describes what they want

**Reason**: La descripción libre deja de ser obligatoria; los datos estructurados la sustituyen.
**Migration**: Ver «The visitor says who they are and, if they wish, what they imagine».
