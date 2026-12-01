# Tasks

## 0. Comprobar antes de construir

- [x] 0.1 **Reproducir o descartar el `NG0500` del `<textarea>`** (riesgo 1 de `design.md`). Pintar `<app-text-area>` en `/contacto`, ejecutar `npm run build:dev` y `npm run test:e2e:hydration`, y anotar el resultado tal cual, sea cual sea. Verificación: el informe dice si hay o no `NG0500`/`NG0505`, con la salida pegada; sin tocar nada más hasta saberlo.
- [x] 0.2 **Solo si el 0.1 lo reproduce**: arreglarlo en `app-text-area`, no en la página, con un test en el spec del primitivo que falle antes del arreglo, y un escenario de hidratación en un delta de `ui-primitives`. Si no se reproduce, marcar esta tarea con la frase «no aplica: no se reproduce» y la evidencia del 0.1. Verificación: `test:e2e:hydration` en verde con el `<textarea>` en la página. **Hecho**: el 0.1 reprodujo NG0500 (nodo de texto de espacio dentro del `<textarea>`); arreglado quitando el espacio entre etiquetas; el test del primitivo falló antes y pasa después; hidratación en verde con el `<textarea>` temporal.

## 1. Lógica del formulario, sin maquetar

- [x] 1.1 Crear `features/contact/consts/contact-form.const.ts` con el patrón de correo, la normalización y el patrón del teléfono (D-4), los topes de longitud (D-3) y la lista cerrada de asuntos por clave. Verificación: un spec con tabla de casos válidos e inválidos —`612 345 678`, `+34 612 345 678`, `612-345-678`, `abc`, `1234`, `a@b`, `a@b.c`— y cobertura ≥80 %.
- [x] 1.2 Crear la función pura que compone el mensaje y la URL de `wa.me` (D-2, D-3), con el número recibido como argumento, **nunca escrito dentro**. Verificación: un spec comprueba que con `&`, `#`, saltos de línea, acentos y emojis la URL decodifica de vuelta al texto original; que empieza por `https://wa.me/` + el número recibido; y **que el test muerde**: quitando la codificación, el caso con `&` falla.

## 2. Página: estructura, cabecera y columna lateral

- [x] 2.1 Reescribir `contact.ts` y `contact.html`: contenedor `max-w-content`, cabecera propia con **un único `<h1>`** (D-5) y rejilla 7/5. Se retiran `IntroPageSection`, `max-w-[1200px]`, la foto de `picsum.photos` y el bloque «Madrid, Spain». Verificación: spec que mide en un iframe de 1280px (patrón de `craft-relaxation.spec.ts`) la rejilla de 12 pistas con gap de 48px y el reparto 7/5; que cuenta un solo `h1`; y que el marcado no contiene `max-w-[`, `picsum` ni «Madrid».
- [x] 2.2 Columna lateral (D-7, D-8): foto `rc-relax.png` con `NgOptimizedImage` en `aspect-4/3`, y los dos enlaces directos con iconos SVG en línea decorativos. Verificación: spec que afirma que los `href` salen de `environment.contact`, que **no** aparecen `hello@sublimecraftart.com` ni `wa.me/#`, que el enlace de WhatsApp lleva `rel="noopener noreferrer"` y el texto oculto de pestaña nueva, y que el nombre accesible de cada enlace contiene su texto visible (SC 2.5.3). Abrir la foto y comprobar que el alt la describe.

## 3. Formulario

- [x] 3.1 Montar el formulario con `FormBuilder` y los primitivos (D-4): nombre y correo en dos columnas, teléfono con su ayuda, asunto y mensaje con `maxLength`. Los errores aparecen tras el primer intento de envío; si es inválido, no se abre nada y el foco pasa al primer campo inválido. Verificación: spec con un caso por campo —vacío, y formato incorrecto donde aplica—, otro que afirma que con el formulario inválido **no se llama** a `open`, y otro que afirma el foco. Muerde: con el `required` del teléfono quitado, falla el caso del teléfono.
- [x] 3.2 Aviso y línea de datos (D-6): `app-callout` con el aviso de que nada se formaliza sin hablar, **antes** del botón en el orden del DOM, y bajo el botón la frase de que se abre WhatsApp y la web no guarda los datos. Verificación: spec que afirma el orden aviso → botón, que el aviso es un `app-callout` y que la frase está presente; y un caso que **recorre las peticiones de red del envío** y falla si hay alguna con los datos hacia otro destino que no sea la URL de WhatsApp.
- [x] 3.3 Envío (D-2): abrir WhatsApp con `DOCUMENT.defaultView?.open(url, '_blank', 'noopener,noreferrer')`, mostrar el panel `aria-live="polite"` con el enlace «Abrir WhatsApp de nuevo» a la misma URL, y **no vaciar** el formulario. Verificación: spec con `open` espiado que comprueba la URL, que el panel y su enlace existen, que el formulario conserva los valores, y que con `defaultView` a `null` el manejador no lanza. **Y que ningún texto posterior al envío contiene** «enviado», «recibido», «entregado», «sent», «received» ni «delivered», en los dos idiomas.

## 4. Texto, SSR y navegador

- [x] 4.1 Claves de i18n en `es.json` y `en.json` con el **mismo conjunto** (`contact.*`): título («Hablemos»), aviso, etiquetas, errores, opciones del asunto, panel de envío, borrador del mensaje, alt de la foto y línea de datos. Se retiran `contact.studioLocation` y las claves que queden sin uso. Se **conserva** `contact.subtitle` (D-6). Verificación: un caso por idioma afirma los textos, y otro afirma que **ningún texto visible sigue en español** tras cambiar a inglés.
  **Hecho.** Paridad `es`/`en` (37 claves cada una) y lista cerrada de claves usadas, en `contact.spec.ts` (`translations`): una clave huérfana o ausente rompe el test (comprobado añadiendo una clave solo en `es`, y dejando `sent.again` igual en `en`). Uso por clave completa y por prefijo dinámico (`errors.<campo>Required`, `draft.<etiqueta>`, `subjects.<asunto>`) comprobado a mano: ninguna sin uso.
  **Cadenas de interfaz en marcado y `.ts`**: este comando sale vacío (cwd `src/app/features/contact`):
  ```bash
  cd src/app/features/contact
  perl -0777 -ne 's/<!--.*?-->//gs; s/\{\{.*?\}\}//gs; s/&\w+;//g; s/^\s*\@(let|if|for|else|switch|case|default)\b.*$//gm; s/^\s*\}\s*$//gm; print "html text: $_\n" for grep { /[A-Za-zÀ-ÿ]{2,}/ } /(?:^|>)([^<>]*)(?=<)/g' contact.html
  grep -nE '(^|[[:space:]])(alt|placeholder|label|aria-label|title)="[^"]*[A-Za-zÀ-ÿ]' contact.html
  for f in contact.ts consts/contact-form.const.ts utils/contact-message.ts; do
    perl -ne 'next if m{^\s*(import\b|//|\*|/\*)}; s{//.*$}{}; while (/[\x27"\x60]([^\x27"\x60\n]*)[\x27"\x60]/g) { $s=$1; $s =~ s/\$\{[^}]*\}//g; print "$ARGV:$.: $s\n" if $s =~ /[A-Za-zÀ-ÿ]/ && $s =~ /\s|^[A-ZÀ-Ý¿¡]|[À-ÿ]/ }' $f
  done
  ```
  Muerde: inyectando `<p>Hola mundo</p>`, `alt="Foto rota"` y `const X = 'Ver colecciones';` imprime las tres líneas (`html text: Hola mundo`, `html attr: …alt="Foto rota"`, `contact.ts:70: Ver colecciones`); restaurado, vuelve a salir vacío. No hay nombres de marca en el marcado.
- [x] 4.2 **Actualizar los marcadores de `/contacto` en `scripts/check-ssr.mjs`** en el mismo commit que el cambio de texto: hoy busca «Let's connect» y «Escríbenos por WhatsApp», y el primero desaparece. Lección del change de la portada, donde `test:ssr` se puso en rojo sin que el servidor fallara. Verificación: `npm run build && npm run test:ssr` en verde, y que el marcador sea texto de i18n y no un dato remoto.
  **Hecho.** Los dos marcadores vigentes, «Hablemos» (`contact.title`) y «Escríbenos por WhatsApp» (`contact.whatsapp`), son claves de `es.json` pintadas en el prerender en español, no datos remotos; el grupo 2 ya había cambiado «Let's connect». No hay nada que tocar en `scripts/check-ssr.mjs`.
- [x] 4.3 **Caso de Playwright con envío real**: rellenar el formulario, pulsar **Intro** en un campo de una sola línea, interceptar `https://wa.me/**` y comprobar que se abre una ventana cuya URL decodifica a los cinco datos. Verificación: `npx playwright test e2e/contact.spec.ts` en verde, y rojo si el manejador del envío se rompe. Es la única prueba del envío con un evento de confianza.
  **Hecho** en `e2e/contact.spec.ts`: Intro real en el teléfono abre una ventana a `https://wa.me/<número>?text=…` (interceptada con `context.route`) cuya URL decodifica a nombre, correo, teléfono, asunto y mensaje (con `&`, `#`, acentos y salto de línea); con el teléfono vacío, Intro no abre nada, `aria-invalid` y el foco quedan en el teléfono. Muerde: con la llamada a `open` comentada, falla el primero (timeout esperando la ventana); con `if (this.form.invalid)` cambiado a `if (false)`, falla el segundo (el foco no queda en el teléfono).
- [ ] 4.4 **Prueba manual con WhatsApp real** de un mensaje en el tope de longitud, con acentos y un salto de línea, para comprobar que el tope de 500 caracteres de D-3 no corta el enlace. **La hace la persona que revisa**, no el developer: se deja el procedimiento escrito en el informe y la casilla se marca con su resultado.

## 5. Verificación de integración

- [ ] 5.1 Recorrido con teclado de `/contacto`: cada campo, el botón y los enlaces reciben el foco en orden coherente con el visual y con indicador visible; el enlace de reserva del panel es alcanzable tras enviar. Verificación: caso de Playwright con la lista de elementos enfocados en orden.
- [ ] 5.2 Contraste de los textos nuevos sobre sus fondos, **calculado** con la fórmula de la SC 1.4.3 sobre el color computado, no estimado. Verificación: tabla de ratios en el informe, ninguna por debajo de 4,5:1 en texto ni de 3:1 en límites de control.
- [ ] 5.3 Comparación visual con la pantalla WEB a 1280px y a 390px, con capturas. Verificación: tabla de desviaciones respecto a la de `design.md`, o la constatación de que no hay. Se esperan dos: la foto (marcador) y el ancho del botón en móvil (riesgo 6).
- [ ] 5.4 Puerta final: `npm run lint`, `npm run lint:tokens`, `npm run test:coverage` (≥80 % por fichero), `npm run build`, `npm run test:ssr`, `npm run test:e2e` y `npm run test:e2e:hydration` (con `build:dev`). Verificación: todos con código 0.
