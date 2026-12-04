# Spec Delta

## MODIFIED Requirements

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
