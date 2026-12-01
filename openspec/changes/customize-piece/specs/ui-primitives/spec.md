# Spec Delta

## Purpose
Capacidad modificada: el grupo de radios gana una variante de tarjetas, que `/personaliza` necesita para elegir categoría, sin tocar el comportamiento de la variante actual.

## ADDED Requirements

### Requirement: Radio group offers a card variant

El grupo de radios SHALL ofrecer una variante `card` en la que cada opción es una tarjeta completa activable, con el estado marcado y el foco visibles sin depender solo del color, y SHALL conservar sin cambios el comportamiento de la variante actual (`list`, la de por defecto).

#### Scenario: Whole card is the target
- **WHEN** se renderiza la variante `card`
- **THEN** pulsar en cualquier punto de la tarjeta marca su opción, y la tarjeta mide al menos 44px en las dos dimensiones

#### Scenario: Selected state is not colour alone
- **WHEN** una opción está marcada
- **THEN** su tarjeta se distingue de las demás por borde y fondo, y el contraste del borde sin marcar contra su fondo es de al menos 3:1

#### Scenario: Native semantics are kept
- **WHEN** se navega la variante `card` con teclado y con lector de pantalla
- **THEN** cada opción es un radio nativo no oculto con `display: none` (por tanto enfocable), el grupo conserva su rol y su etiqueta, y las flechas mueven la selección y el foco igual que en la variante `list`

#### Scenario: Decorative icon from the caller
- **WHEN** quien usa el grupo proyecta una plantilla de icono
- **THEN** se pinta sobre la etiqueta de cada opción, es decorativo para tecnologías de asistencia, y sin plantilla la tarjeta solo muestra la etiqueta

#### Scenario: Same markup on server and client
- **WHEN** la variante `card` se prerenderiza y se hidrata
- **THEN** el marcado coincide y no se emite ningún aviso de hidratación

#### Scenario: Existing variant unchanged
- **WHEN** se renderiza el grupo sin indicar variante
- **THEN** el marcado y el comportamiento son los de antes de este change

#### Scenario: Fast arrow presses
- **WHEN** se pulsan dos flechas seguidas, sin esperar a que el valor vuelva a pintarse, en el grupo de radios (en cualquiera de sus variantes)
- **THEN** la selección avanza dos opciones y no una, y el foco la acompaña

### Requirement: Text area counter stays on one line

El contador de caracteres del área de texto SHALL mostrarse siempre en una sola línea, sin encogerse ni partirse, aunque la pista o el mensaje de error compartan la fila en una columna estrecha.

#### Scenario: Counter beside a long hint
- **WHEN** el área de texto con límite de longitud muestra una pista larga en una columna estrecha
- **THEN** el contador («0 / 600») permanece en una sola línea
