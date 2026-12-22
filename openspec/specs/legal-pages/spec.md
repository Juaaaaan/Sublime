# legal-pages Specification

## Purpose
Define el comportamiento observable de las páginas legales de Sublime (aviso legal, política de privacidad y términos y condiciones): que existan, que describan solo lo que el sitio hace de verdad, que no inventen datos del titular y que se puedan usar con teclado y en pantallas estrechas.

## Requirements

### Requirement: Each legal page has its own page
`/aviso-legal`, `/politica-de-privacidad` y `/terminos-y-condiciones` SHALL existir, generarse en el servidor con su contenido completo, hidratarse sin avisos y tener título y descripción propios en es y en. Cada una SHALL tener un único `<h1>`, un `<h2>` por apartado y no saltarse niveles de título, y SHALL figurar en `sitemap.xml`.

#### Scenario: Prerendered content
- **WHEN** se pide cada página al servidor construido
- **THEN** la respuesta contiene su `<h1>` y el texto de sus apartados, sin esperar al navegador

#### Scenario: Document title and description
- **WHEN** se navega a cada una de las tres páginas en es y en
- **THEN** el título del documento y la descripción son propios de esa página y están en el idioma activo

#### Scenario: Headings
- **WHEN** se inspeccionan los títulos de cada página
- **THEN** hay un único `<h1>` y ningún `<h2>` ni `<h3>` salta de nivel

### Requirement: Unknown seller data is shown as pending
Lo que el código no puede saber SHALL mostrarse como «Pendiente de rellenar» (en en, «To be completed») y no SHALL sustituirse por un valor supuesto, inventado ni reutilizado de otro dato. Esto incluye razón social, NIF, dirección, correo para ejercer derechos y plazo de conservación de las conversaciones. Cada dato SHALL tener un único origen, `SELLER_DATA` o `LEGAL_DATA`, de modo que rellenar un valor lo actualice en todas las páginas.

#### Scenario: Pending marker
- **WHEN** un dato del titular está sin rellenar
- **THEN** la página muestra «Pendiente de rellenar» junto a su etiqueta, en cursiva, y no un guion ni un texto en blanco

#### Scenario: Filled value
- **WHEN** un dato se rellena en su constante
- **THEN** las páginas que lo muestran lo enseñan en lugar del marcador, sin cambiar nada más

#### Scenario: Single source
- **WHEN** se busca de dónde sale la razón social, el NIF o la dirección de las páginas legales
- **THEN** salen de `SELLER_DATA` (a través de `app-seller-details`), y el correo de derechos y la conservación de `LEGAL_DATA`, sin otra copia en las páginas

### Requirement: The privacy policy describes only what the site does
La política de privacidad SHALL describir únicamente tratamientos que el código demuestra: que los formularios abren WhatsApp con el mensaje escrito y la web no lo guarda ni lo envía a un servicio propio; que el navegador guarda el idioma y la cesta en `localStorage`, sin enviarlos a ningún sitio; y que Vercel (alojamiento y analítica), Supabase (catálogo e imágenes), Google Fonts, WhatsApp e Instagram reciben datos técnicos o la conversación según corresponda. SHALL NOT afirmar nada que no se pueda comprobar en el código, como «sin cookies», «datos anonimizados», una región de alojamiento o un plazo de conservación concreto.

#### Scenario: Forms
- **WHEN** se lee el apartado de formularios
- **THEN** explica que se abre WhatsApp con el mensaje ya escrito, que la web no lo guarda y que desde ese momento lo trata WhatsApp y quien atiende la conversación

#### Scenario: Browser storage
- **WHEN** se lee el apartado del navegador
- **THEN** nombra las dos claves que se guardan (`sublime.lang` y `sublime.cart.v1`), para qué sirven y que no se envían a ningún servidor

#### Scenario: Third parties
- **WHEN** se lee el apartado de terceros
- **THEN** nombra a Vercel, Supabase, Google Fonts, WhatsApp e Instagram y qué ocurre con cada uno, sin afirmar nada sobre cookies ni anonimización de la analítica

#### Scenario: Rights and retention
- **WHEN** el correo de derechos o el plazo de conservación no están rellenos
- **THEN** el apartado correspondiente muestra «Pendiente de rellenar» y no un correo ni un plazo supuestos

### Requirement: The privacy facts are guarded against drift
Un test SHALL fallar si el código fuente de la aplicación empieza a guardar o enviar datos de un modo que la política no recoge: una llamada `.insert(`, el uso de `document.cookie` o `sessionStorage`, una clave de `localStorage` distinta de las dos documentadas, o un host externo nuevo en `index.html`.

#### Scenario: New storage key
- **WHEN** se añade en `src/` una tercera clave de `localStorage`
- **THEN** el test falla indicando que hay que actualizar la política de privacidad

#### Scenario: New third party
- **WHEN** `index.html` carga un recurso de un host que la política no menciona
- **THEN** el test falla

### Requirement: The terms describe the real order flow
Los términos y condiciones SHALL describir cómo se hace un pedido hoy: sin pago en la web, hablando antes con la clienta por WhatsApp o correo, pagando por Bizum, Revolut o transferencia, y sin que quede formalizado hasta hablar personalmente. SHALL remitir a `/envios-y-devoluciones` para envío, desistimiento, daños y garantía en lugar de repetirlos, y SHALL NOT prometer plazos de entrega, entrega inmediata ni precios o impuestos que el sitio no confirme.

#### Scenario: Order flow
- **WHEN** se lee el apartado de pedidos
- **THEN** dice que no se paga en la web y que el pedido no queda formalizado hasta hablar con la clienta

#### Scenario: Returns reference
- **WHEN** se lee el apartado de devoluciones o garantía
- **THEN** enlaza `/envios-y-devoluciones` y no contradice lo que dice esa página

#### Scenario: No unconfirmed promises
- **WHEN** se buscan «24 horas» y «entrega inmediata» (y sus equivalentes en inglés) en los textos de las tres páginas, en es y en
- **THEN** no aparecen

### Requirement: Forms point to the privacy policy
Las frases que dicen que la web no guarda lo que se escribe en `/contacto`, `/personaliza` y el formulario de `/talleres` SHALL ir acompañadas de un enlace a `/politica-de-privacidad`, con su texto en el idioma activo. La frase existente no cambia.

#### Scenario: Link next to the note
- **WHEN** se mira la frase sobre datos de cada uno de los tres formularios
- **THEN** hay un enlace a la política de privacidad, con zona pulsable de al menos 44 px, y la frase original sigue igual

### Requirement: Legal pages are readable and operable
Cada página SHALL poder leerse y recorrerse con teclado y en pantallas de 320 px de ancho sin desplazamiento horizontal, con contraste de texto de al menos 4,5:1 y con la fecha de última actualización visible en el idioma activo.

#### Scenario: Narrow screen
- **WHEN** se abre cada página a 320 px
- **THEN** no hay desplazamiento horizontal y ningún texto queda recortado

#### Scenario: Keyboard
- **WHEN** se recorre cada página con la tecla Tab
- **THEN** todos los enlaces reciben foco visible y se alcanzan en un orden lógico

#### Scenario: Last update
- **WHEN** se mira el encabezado de cada página
- **THEN** muestra la fecha de última actualización con el formato del idioma activo

### Requirement: Legal pages carry no hardcoded copy
Todo el texto de las páginas, los componentes compartidos nuevos y los enlaces del pie SHALL llegar por Transloco, con las mismas claves en es y en.

#### Scenario: Translation parity
- **WHEN** se comparan `es.json` y `en.json`
- **THEN** tienen exactamente las mismas claves legales

#### Scenario: Language switch
- **WHEN** se cambia el idioma estando en una página legal
- **THEN** el título y los apartados cambian de idioma sin recargar

### Requirement: The terms describe the promotions
Los términos SHALL indicar, en es y en: porcentaje y código de cada cupón, que `CUMPLESUBLIME` vale solo el 27 de enero, que `BIENVENIDA` es para la primera compra y se comprueba al confirmar el pedido, que no se acumulan, que se aplican a productos y no al envío, y que los pedidos hechos en viernes llevan un marcapáginas de regalo.

#### Scenario: Conditions section
- **WHEN** se abre `/terminos-y-condiciones`
- **THEN** hay un apartado de promociones con esas condiciones
