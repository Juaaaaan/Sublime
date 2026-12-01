/**
 * Ayudas de medicion para los specs de `/cuidados`: montan un marcado en un **iframe de ancho
 * fijo** y devuelven su documento. Karma corre con una ventana de ~756px, asi que las clases
 * `md:` y `lg:` no se aplican nunca en la ventana del test: medir ahi daria por buena
 * cualquier reparticion de columnas.
 *
 * Solo DOM, sin Jasmine: este fichero lo importan los specs y nunca la aplicacion.
 */
export interface Rendered {
  readonly doc: Document;
  readonly view: Window;
  readonly dispose: () => void;
}

/** Hoja de estilos del proyecto aplicada: lo que sondean las dos ayudas siguientes. */
const stylesApplied = (view: Window, probe: Element) => {
  const s = view.getComputedStyle(probe);
  return s.maxWidth === '1200px' && s.paddingLeft === '32px' && s.fontSize === '18px';
};

/** Espera a que la hoja de estilos del proyecto este aplicada antes de medir. */
export async function waitForProjectStyles(): Promise<void> {
  const probe = document.createElement('div');
  probe.className = 'max-w-content px-margin-safe text-body-lg';
  document.body.appendChild(probe);

  for (let i = 0; i < 200 && !stylesApplied(window, probe); i++) {
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  const applied = stylesApplied(window, probe);
  probe.remove();
  if (!applied) throw new Error('la hoja de estilos del proyecto no llego a aplicarse');
}

/**
 * Monta `html` en un iframe de `width`px con la hoja de estilos del proyecto copiada **ya
 * resuelta** (en un iframe escrito con `document.write` la base es `about:blank`).
 */
export async function renderAt(html: string, width: number): Promise<Rendered> {
  await waitForProjectStyles();

  const frame = document.createElement('iframe');
  frame.style.cssText = `width:${width}px;height:1400px;border:0;position:absolute;left:-9999px`;
  document.body.appendChild(frame);

  const doc = frame.contentDocument!;
  doc.open();
  doc.write('<!doctype html><html><head></head><body></body></html>');
  doc.close();

  const style = doc.createElement('style');
  style.textContent = Array.from(document.styleSheets)
    .flatMap((sheet) => Array.from(sheet.cssRules).map((rule) => rule.cssText))
    .join('\n');
  doc.head.appendChild(style);
  doc.body.style.margin = '0';
  doc.body.innerHTML = html;

  return { doc, view: doc.defaultView!, dispose: () => frame.remove() };
}

/** `'12.5px'` -> `12.5`. */
export function px(value: string): number {
  return parseFloat(value);
}
