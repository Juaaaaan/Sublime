# collections-page Specification

## Purpose
Define el comportamiento observable de la página de colecciones: qué colecciones enseña, cómo se llega a sus piezas, qué ocurre mientras cargan o fallan y qué no debe afirmar.

## Requirements

### Requirement: The page shows the catalogue's collections
`/colecciones` SHALL mostrar un capítulo por cada colección activa con al menos una pieza activa, en orden de creación y, a igualdad, por nombre. Cada capítulo SHALL mostrar su número, el nombre tal como está en el catálogo, su descripción y la foto de su primera pieza con imagen, o el texto de foto pendiente. Las colecciones sin piezas NO SHALL mostrarse.

#### Scenario: Two collections
- **WHEN** el catálogo devuelve dos colecciones con piezas
- **THEN** aparecen dos capítulos numerados, con la foto a un lado y al otro alternativamente en pantalla ancha

#### Scenario: Empty collection
- **WHEN** una colección activa no tiene piezas activas
- **THEN** no aparece

### Requirement: Descriptions follow the language
La descripción SHALL mostrarse en el idioma activo cuando exista traducción para el identificador de la colección, y en otro caso SHALL mostrar la del catálogo. Los nombres NO SHALL traducirse.

#### Scenario: Translated and untranslated
- **WHEN** el sitio está en español
- **THEN** una colección conocida muestra su descripción en español y una desconocida la del catálogo

### Requirement: Each collection reveals its pieces
Cada capítulo SHALL tener un botón que despliega y vuelve a ocultar sus piezas debajo, anunciando su estado, con un nombre accesible que incluya la colección. Las piezas SHALL usar la tarjeta de producto con la acción de añadir a la cesta, que se comporta como en `/joyeria`. La página NO SHALL tener ningún control que no haga nada.

#### Scenario: Show and hide
- **WHEN** la visitante pulsa el botón de una colección y vuelve a pulsarlo
- **THEN** sus piezas aparecen y desaparecen, el botón anuncia el estado y el foco permanece en él

#### Scenario: Add a piece
- **WHEN** pulsa «Añadir a la cesta» en una pieza desplegada
- **THEN** la pieza entra en la cesta y se confirma

### Requirement: Loading, empty and failure are honest
La cabecera SHALL verse en todos los estados. Mientras carga SHALL mostrar un esqueleto; si falla SHALL avisar del error; si no hay colecciones SHALL decirlo. El HTML generado en el servidor NO SHALL afirmar que no hay colecciones.

#### Scenario: Request fails
- **WHEN** la lectura del catálogo falla
- **THEN** se anuncia un error y no el mensaje de vacío

#### Scenario: Prerendered shell
- **WHEN** se pide la página al servidor construido
- **THEN** contiene el título y la entradilla y no el mensaje de vacío

### Requirement: One outline and one language
La página SHALL tener un único `<h1>`, un `<h2>` por colección, ningún salto de nivel, y todo su texto de interfaz y alternativo en el idioma activo. No SHALL desbordar a 320 px.

#### Scenario: Heading outline
- **WHEN** se recorren los encabezados con las piezas desplegadas
- **THEN** hay un `<h1>`, los capítulos son `<h2>` y las piezas `<h3>`

### Requirement: The page makes no unconfirmed claims
La interfaz NO SHALL afirmar materiales, resistencias, origen de ingredientes, baños de metal ni unicidad de las piezas.

#### Scenario: No material claims
- **WHEN** se inspecciona el texto de interfaz en ambos idiomas
- **THEN** no aparece ninguna de esas afirmaciones
