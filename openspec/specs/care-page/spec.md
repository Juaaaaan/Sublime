# care-page Specification

## Purpose
Define el comportamiento observable de la página de cuidados y tiempos: qué cuenta sobre cuánto tarda cada línea de producto, cómo se cuida cada una y cuándo y cómo llega el pedido, con qué estructura, y qué no debe afirmar ni ofrecer.

## Requirements

### Requirement: The page has one heading and one language

`/cuidados` SHALL tener exactamente un encabezado de primer nivel, que nombra la página, y los encabezados de nivel inferior SHALL formar un esquema sin saltos de nivel. Todo su texto SHALL estar en el idioma activo del sitio, sin ningún texto visible escrito en el marcado fuera de la traducción.

#### Scenario: A single top-level heading
- **WHEN** se carga la página
- **THEN** contiene un único encabezado de primer nivel, y cada línea de producto y la sección de envío tienen un encabezado de segundo nivel

#### Scenario: No skipped heading levels
- **WHEN** se recorren los encabezados de la página en orden
- **THEN** ninguno salta más de un nivel respecto al anterior

#### Scenario: The page follows the language
- **WHEN** la visitante cambia de idioma
- **THEN** cada texto visible de la página, incluidas las etiquetas, las unidades y los textos de los consejos, pasa al nuevo idioma

### Requirement: Each product line states how long it takes to make

La página SHALL presentar tres líneas de producto —joyería en resina, alambre y fornituras, y tote bags— y para cada una SHALL indicar su plazo de fabricación en días laborables, con una explicación breve de en qué consiste. Los plazos SHALL proceder de un único conjunto de datos, no de cadenas de texto repetidas.

#### Scenario: Three lines, each with its time
- **WHEN** se carga la página
- **THEN** aparecen tres tarjetas de línea, cada una con su nombre, su descripción y su plazo expresado como un rango de días laborables

#### Scenario: A range with an extra note
- **WHEN** una línea tiene un plazo máximo ampliado
- **THEN** la tarjeta lo muestra como nota bajo el rango y no lo mezcla con él

#### Scenario: Times come from data
- **WHEN** cambia el plazo de una línea en el conjunto de datos
- **THEN** la página muestra el nuevo plazo sin cambiar el marcado ni el texto traducido

### Requirement: Each product line says how to care for it

Cada línea SHALL ofrecer **cuatro consejos de cuidado** y **un consejo final**, cada consejo con un título corto y una frase. Los consejos SHALL presentarse como una lista.

#### Scenario: Four tips and a closing tip
- **WHEN** se inspecciona la tarjeta de una línea
- **THEN** contiene una lista de cuatro consejos, cada uno con título y explicación, y un consejo final separado de ellos

#### Scenario: Icons never carry meaning alone
- **WHEN** un consejo o un valor lleva icono
- **THEN** el icono está oculto a tecnologías de asistencia y el mismo significado está dicho con texto

### Requirement: Shipping and packaging are explained

La página SHALL explicar el envío a la España peninsular con su plazo en horas y su tarifa, la modalidad de entrega en mano acordada con la clienta, y la regla de las piezas personalizadas. La tarifa y el umbral de envío gratuito SHALL salir de un único dato numérico y SHALL escribirse con el formato de moneda del idioma activo.

#### Scenario: Mainland shipping
- **WHEN** se carga la página
- **THEN** una tarjeta muestra el plazo de envío en horas, la tarifa y el importe desde el que el envío es gratuito

#### Scenario: Prices follow the language
- **WHEN** la visitante cambia de idioma
- **THEN** los importes cambian al formato de moneda de ese idioma y siguen representando la misma cantidad

#### Scenario: Hand delivery is coordinated first
- **WHEN** se lee la tarjeta de entrega en mano
- **THEN** dice que el punto y el horario se acuerdan antes con la clienta

#### Scenario: Customised pieces and returns
- **WHEN** se lee la fila de piezas personalizadas
- **THEN** dice que las piezas personalizadas no admiten desistimiento, que las demás tienen 14 días naturales desde la entrega, y que un daño o defecto queda cubierto por la garantía legal

### Requirement: The page offers no control that does nothing

La página NO SHALL contener ningún botón ni enlace que no lleve a ningún sitio o no haga lo que su etiqueta promete. Su contenido SHALL tener un único control: el enlace de la fila de devoluciones a `/envios-y-devoluciones`. NO SHALL ofrecer descargar un documento que no existe.

#### Scenario: A read-only page
- **WHEN** se recorre la página con el teclado
- **THEN** el único elemento de su contenido que recibe el foco es el enlace a la política, con foco visible y 44 px de alto

#### Scenario: No promises of files
- **WHEN** se inspecciona el texto de la página
- **THEN** no hay ninguna etiqueta que prometa un archivo descargable

### Requirement: The page makes no unconfirmed claims

La página NO SHALL afirmar ningún lugar, certificación, material de empaquetado o composición del producto, plazo de servicio o promesa de servicio que la clienta no haya confirmado. NO SHALL escribirse en primera persona como biografía de la artesana, y NO SHALL atribuirse ninguna frase a una persona real.

#### Scenario: No named place
- **WHEN** se inspecciona el texto de la página
- **THEN** no nombra ningún municipio ni región distinto de los cuatro de la entrega en mano confirmados

#### Scenario: No material or certification claims
- **WHEN** se inspecciona el texto de la página
- **THEN** no afirma que el empaquetado sea biodegradable ni que el algodón sea orgánico, ni que las piezas sean hipoalergénicas

#### Scenario: No service promises
- **WHEN** se inspecciona el texto de la página
- **THEN** no promete número de seguimiento, solución inmediata ni el contenido concreto del paquete

#### Scenario: Lead times are indicative and say when they start
- **WHEN** se lee la cabecera de la página
- **THEN** una línea dice que los plazos son orientativos y que empiezan a contar cuando se ha hablado con la tienda y la clienta ha confirmado el pago

#### Scenario: Hand delivery is not presented as free without a zone
- **WHEN** se lee la tarjeta de entrega en mano
- **THEN** la gratuidad se afirma solo para los cuatro municipios confirmados, nunca sin nombrar la zona

### Requirement: The layout follows the design at each breakpoint

La banda de tres valores SHALL mostrarse en tres columnas desde el ancho medio y apilada por debajo. La tarjeta de cada línea SHALL partirse en dos columnas con reparto de un tercio y dos tercios desde el ancho grande y apilarse por debajo, y sus consejos SHALL ir en dos columnas desde el ancho medio. Las dos tarjetas de envío SHALL ir en dos columnas desde el ancho medio.

#### Scenario: Wide layout
- **WHEN** la ventana mide 1280px de ancho
- **THEN** la banda de valores tiene tres columnas de igual ancho, cada tarjeta de línea reparte su ancho en un tercio y dos tercios, los consejos van en dos columnas y las tarjetas de envío en dos

#### Scenario: Narrow layout
- **WHEN** la ventana mide 390px de ancho
- **THEN** todo se apila en una columna, el contenido no desborda horizontalmente y no hay barra de desplazamiento horizontal

#### Scenario: Medium layout
- **WHEN** la ventana mide 800px de ancho
- **THEN** la banda de valores tiene tres columnas, los consejos van en dos columnas y las dos columnas de la tarjeta de línea siguen apiladas

#### Scenario: Closing space under the dark section
- **WHEN** se mide el espacio entre la sección oscura de envío y el final de la página
- **THEN** son 96px, sin margen adicional, porque no hay un bloque posterior que separar

#### Scenario: Clearance under the header
- **WHEN** se carga la página
- **THEN** el `<h1>` queda separado de la cabecera por el espacio de la página y no por un hueco duplicado

### Requirement: Text is readable on every background

Cada texto de la página SHALL tener un contraste de al menos 4,5:1 con su fondo, incluido el texto sobre la sección oscura y sobre los fondos translúcidos, y cada borde o icono con significado SHALL tener al menos 3:1. Ningún texto SHALL ser más pequeño que 12px ni usar valores fuera de la escala tipográfica.

#### Scenario: Text on the dark section
- **WHEN** se calcula el contraste del texto de la sección de envío con la fórmula de la SC 1.4.3 sobre los colores computados
- **THEN** ninguno queda por debajo de 4,5:1

#### Scenario: Text on translucent surfaces
- **WHEN** un texto está sobre un fondo con transparencia
- **THEN** el contraste se calcula contra el color compuesto de todos los fondos de sus ancestros, no contra el del elemento solo

### Requirement: The page renders on the server

`/cuidados` SHALL generarse en el servidor con su contenido completo y SHALL hidratarse sin avisos de hidratación.

#### Scenario: Prerendered content
- **WHEN** se pide la página al servidor construido
- **THEN** la respuesta contiene el título de la página y el texto de sus secciones, no la cáscara del cliente

#### Scenario: Hydration without warnings
- **WHEN** se hidrata la página en un build de desarrollo
- **THEN** no aparece ningún aviso de hidratación en la consola

### Requirement: Hand delivery towns are named
La tarjeta de entrega en mano SHALL nombrar Perales de Tajuña, Tielmes, Morata de Tajuña y Arganda del Rey, desde el mismo dato que usa el carrito, y SHALL decir que en ellos es gratuita (confirmado por el usuario el 2026-12-03).

#### Scenario: Towns on the card
- **WHEN** se lee la tarjeta de entrega en mano
- **THEN** aparecen los cuatro municipios, que la entrega en mano es gratuita y que el punto y el horario se acuerdan antes
