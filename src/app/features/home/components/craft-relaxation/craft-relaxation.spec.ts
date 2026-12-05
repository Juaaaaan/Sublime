import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, Routes, provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { CraftRelaxation } from './craft-relaxation';

@Component({ template: '' })
class StubPage {}

/** La ruta a la que apunta el enlace de la seccion, mas la de arranque. */
const testRoutes: Routes = [
  { path: '', component: StubPage },
  { path: 'colecciones', component: StubPage },
];

/** Punto de ruptura `lg` de Tailwind: por debajo, las clases `lg:` no se aplican. */
const LG = 1024;

/** `rgb(84, 99, 76)` -> `[84, 99, 76]`. */
function channels(color: string): [number, number, number] {
  const parts = color.match(/[\d.]+(?:e-?\d+)?/g);
  if (!parts || parts.length < 3) throw new Error(`color no reconocido: ${color}`);
  const [r, g, b] = parts.slice(0, 3).map((p) => Math.round(Number(p)));
  return [r, g, b];
}

/** Luminancia relativa de WCAG 2.1 (formula de la SC 1.4.3). */
function luminance(color: string): number {
  const [r, g, b] = channels(color).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Ratio de contraste entre dos colores calculados por el navegador, no estimado. */
function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** El color real de un token de fondo, resuelto por la hoja de estilos de la aplicacion. */
function tokenColor(className: string): string {
  const probe = document.createElement('div');
  probe.className = className;
  document.body.appendChild(probe);
  const color = getComputedStyle(probe).backgroundColor;
  probe.remove();
  return color;
}

/**
 * Monta un marcado en un **iframe de 1280px** y devuelve su documento.
 *
 * Karma corre con una ventana de 756px, asi que las clases `lg:` no llegan a aplicarse nunca:
 * medir el 6/6 en la ventana del test seria medir la pila de movil y dar por buena cualquier
 * reparticion de columnas. El CSS se copia **ya resuelto**, porque dentro de un iframe escrito
 * con `document.write` la base es `about:blank` y un href relativo no cargaria; la sonda del
 * final aborta si no llego, para que los `expect` no midan un documento desnudo.
 *
 * Tambien rodea el fallo intermitente de la suite completa, en el que un elemento desanclado
 * del documento devuelve los valores por defecto del navegador con las clases intactas: el
 * iframe trae su propio documento y su propia copia de la hoja de estilos.
 */
async function renderAtDesktop(html: string): Promise<{ doc: Document; dispose: () => void }> {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'width:1280px;height:1200px;border:0;position:absolute;left:-9999px';
  document.body.appendChild(frame);

  const doc = frame.contentDocument!;
  doc.open();
  doc.write('<!doctype html><html><head></head><body></body></html>');
  doc.close();

  const css = Array.from(document.styleSheets)
    .flatMap((sheet) => {
      try {
        return Array.from(sheet.cssRules).map((rule) => rule.cssText);
      } catch {
        return [];
      }
    })
    .join('\n');
  const style = doc.createElement('style');
  style.textContent = css;
  doc.head.appendChild(style);

  doc.body.innerHTML = html;

  const probe = doc.querySelector('section') as HTMLElement;
  if (doc.defaultView!.getComputedStyle(probe).maxWidth !== '1200px') {
    throw new Error('el iframe de escritorio se monto sin la hoja de estilos del proyecto');
  }

  return { doc, dispose: () => frame.remove() };
}

/**
 * Espera a que la hoja de estilos de la aplicacion este **aplicada** antes de medir: Karma la
 * sirve por `<link>` y un caso puede llegar a medir un documento al que todavia no se le ha
 * aplicado, con los valores por defecto del navegador. La sonda lleva utilidades escritas a
 * mano aqui, no las del componente, para que la espera no enmascare un fallo del marcado.
 */
async function waitForProjectStyles(): Promise<void> {
  const probe = document.createElement('div');
  probe.className = 'max-w-content px-margin-safe py-16 text-body-lg';
  document.body.appendChild(probe);

  const applied = () => {
    const s = getComputedStyle(probe);
    return s.maxWidth === '1200px' && s.paddingLeft === '32px' && s.fontSize === '18px';
  };

  try {
    for (let i = 0; i < 200 && !applied(); i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    if (!applied()) throw new Error('la hoja de estilos del proyecto no llego a aplicarse');
  } finally {
    probe.remove();
  }
}

describe('CraftRelaxation', () => {
  let component: CraftRelaxation;
  let fixture: ComponentFixture<CraftRelaxation>;
  let router: Router;

  const el = () => fixture.nativeElement as HTMLElement;
  const section = () => el().querySelector('section') as HTMLElement;
  const eyebrow = () => el().querySelector('p') as HTMLElement;
  const heading = () => el().querySelector('h2') as HTMLElement;
  const quote = () => el().querySelectorAll('p')[1] as HTMLElement;
  const body = () => el().querySelectorAll('p')[2] as HTMLElement;
  const steps = () => Array.from(el().querySelectorAll('ol > li')) as HTMLElement[];
  const link = () => el().querySelector('a') as HTMLAnchorElement;
  const figure = () => el().querySelector('figure') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CraftRelaxation, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter(testRoutes)],
    }).compileComponents();

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(CraftRelaxation);
    component = fixture.componentInstance;
    // Medir computado exige el componente dentro del documento con la hoja de estilos de la
    // aplicacion aplicada: una clase que no emite CSS pasa igual si solo se comparan cadenas.
    document.body.appendChild(el());
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => el().remove());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ─────────────── Tarea 3.2: medidas de la tabla «6.» del frame ───────────────
  describe('split 6/6 layout against the WEB frame', () => {
    it('should wrap the section at 1200px with the safe margin and 64px of air', async () => {
      const styles = getComputedStyle(section());

      expect(styles.maxWidth).toBe('1200px');
      // 16px por debajo de `md` (Karma mide 756px) y el margen seguro de 32px desde ahi.
      expect(styles.paddingLeft).toBe('16px');
      expect(styles.paddingRight).toBe('16px');
      expect(styles.paddingTop).toBe('64px');
      expect(styles.paddingBottom).toBe('64px');

      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const wide = doc.defaultView!.getComputedStyle(doc.querySelector('section')!);
        expect(wide.paddingLeft).toBe('32px');
        expect(wide.paddingRight).toBe('32px');
      } finally {
        dispose();
      }
    });

    it('should stack the two columns on a narrow viewport', () => {
      const grid = section().firstElementChild as HTMLElement;
      const columns = Array.from(grid.querySelectorAll(':scope > *'));

      expect(columns.length).toBe(2);
      expect(window.innerWidth).toBeLessThan(LG);
      const [text, image] = columns.map((c) => c.getBoundingClientRect());
      expect(image.top).toBeGreaterThanOrEqual(text.bottom);
    });

    it('should split the desktop grid into two halves of 6 columns, with a 48px gap', async () => {
      const { doc, dispose } = await renderAtDesktop(el().innerHTML);

      try {
        const view = doc.defaultView!;
        const grid = (doc.querySelector('section') as HTMLElement).firstElementChild as HTMLElement;
        const columns = Array.from(grid.querySelectorAll(':scope > *'));

        expect(view.getComputedStyle(grid).gridTemplateColumns.split(' ').length).toBe(12);
        expect(view.getComputedStyle(grid).columnGap).toBe('48px');

        // Mitad y mitad medido: con 7/5 la diferencia seria de ~190px.
        const [textBox, imageBox] = columns.map((c) => c.getBoundingClientRect());
        expect(textBox.width).toBeCloseTo(imageBox.width, 0);
        expect(imageBox.left).toBeGreaterThan(textBox.right);
        // Centradas entre si: con `items-center` lo que coincide es el centro, no el borde.
        expect((textBox.top + textBox.bottom) / 2).toBeCloseTo(
          (imageBox.top + imageBox.bottom) / 2,
          0,
        );
      } finally {
        dispose();
      }
    });

    it('should head the column with a 12px eyebrow in weight 700 and wide tracking', () => {
      const styles = getComputedStyle(eyebrow());

      expect(styles.fontSize).toBe('12px');
      expect(styles.fontWeight).toBe('700');
      expect(styles.textTransform).toBe('uppercase');
      // tracking ancho: 0.1em (tracking-widest del frame) sobre 12px
      expect(parseFloat(styles.letterSpacing)).toBeCloseTo(1.2, 1);
      expect(channels(styles.color)).toEqual([84, 99, 76]);
    });

    it('should title the section at 28px, 48px from md, 4px below the eyebrow', async () => {
      expect(el().querySelectorAll('h2').length).toBe(1);

      const styles = getComputedStyle(heading());
      // 28px por debajo de `md`; 48px (`headline-xl` del frame) desde ahi.
      expect(styles.fontSize).toBe('28px');
      expect(styles.marginTop).toBe('4px');

      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const wide = doc.defaultView!.getComputedStyle(doc.querySelector('h2')!);
        expect(wide.fontSize).toBe('48px');
        expect(wide.fontWeight).toBe('700');
      } finally {
        dispose();
      }
    });

    it('should set the quote at 24px italic weight 300 and the body at 18px', () => {
      const quoteStyles = getComputedStyle(quote());
      expect(quoteStyles.fontSize).toBe('24px');
      expect(quoteStyles.fontStyle).toBe('italic');
      expect(quoteStyles.fontWeight).toBe('300');
      // agrupada con el h2: 4px, no 24
      expect(quoteStyles.marginTop).toBe('4px');

      const bodyStyles = getComputedStyle(body());
      expect(bodyStyles.fontSize).toBe('18px');
      expect(bodyStyles.fontStyle).toBe('normal');
      // Interlineado holgado: `leading-relaxed` = 1.625 sobre 18px.
      expect(parseFloat(bodyStyles.lineHeight) / 18).toBeCloseTo(1.625, 2);
    });

    /**
     * La lista es un `<ol>` y no una pila de `<div>`: el orden de los dos pasos es
     * informacion, y asi lo anuncia un lector de pantalla sin depender de las cifras —que van
     * `aria-hidden` precisamente para no leerse dos veces—.
     */
    it('should lay the process out as a numbered list of two steps, 16px apart', () => {
      const list = el().querySelector('ol') as HTMLElement;

      expect(list.tagName).toBe('OL');
      expect(steps().length).toBe(2);
      expect(getComputedStyle(list).rowGap).toBe('16px');

      const numbers = steps().map((li) => li.querySelector('span') as HTMLElement);
      expect(numbers.map((n) => n.textContent!.trim())).toEqual(['01', '02']);
      for (const number of numbers) {
        expect(number.getAttribute('aria-hidden')).toBe('true');
        expect(getComputedStyle(number).fontSize).toBe('14px');
        expect(getComputedStyle(number).fontWeight).toBe('700');
      }

      for (const step of steps()) {
        const title = step.querySelector('h3') as HTMLElement;
        const text = step.querySelector('p') as HTMLElement;
        expect(getComputedStyle(title).fontSize).toBe('16px');
        expect(getComputedStyle(title).fontWeight).toBe('600');
        expect(getComputedStyle(text).fontSize).toBe('14px');
      }
    });

    it('should show the photograph in 4/3 with an 8px radius, via NgOptimizedImage', () => {
      const images = Array.from(el().querySelectorAll('img')) as HTMLImageElement[];

      expect(images.length).toBe(1);
      // `NgOptimizedImage` es quien copia `ngSrc` a `src`: un `<img src>` a mano no lo tendria.
      expect(images[0].getAttribute('src')).toContain('images/home/rc-relax.png');
      expect(images[0].getAttribute('loading')).toBe('lazy');
      // El alt describe la foto de verdad, no la seccion.
      expect(images[0].getAttribute('alt')).toBe(
        'Lavanda seca, alicates y un pincel junto a dos piezas de resina con pan de oro, sobre la mesa del taller',
      );

      const box = figure().getBoundingClientRect();
      expect(box.width / box.height).toBeCloseTo(4 / 3, 2);
      expect(getComputedStyle(figure()).borderRadius).toBe('8px');
      expect(getComputedStyle(figure()).overflow).toBe('hidden');
    });
  });

  // ───────────────── Contraste y clases que el frame se salta ─────────────────
  describe('contrast and classes the frame gets wrong', () => {
    it('should read the quote above 4.5:1 over the canvas, not in sage-leaf', () => {
      const color = getComputedStyle(quote()).color;

      // `sage-leaf` daria 2,77:1 aqui; `secondary` (#54634c) sube a 6,1:1 sin perder el verde.
      expect(channels(color)).toEqual([84, 99, 76]);
      expect(contrast(color, tokenColor('bg-surface'))).toBeGreaterThan(4.5);
    });

    it('should keep every text of the section above 4.5:1 over the canvas', () => {
      const canvas = tokenColor('bg-surface');
      const texts = [eyebrow(), heading(), quote(), body(), link()];
      for (const step of steps()) {
        texts.push(step.querySelector('h3') as HTMLElement, step.querySelector('p') as HTMLElement);
      }

      for (const node of texts) {
        const color = getComputedStyle(node).color;
        expect(contrast(color, canvas))
          .withContext(`${node.tagName}: ${color}`)
          .toBeGreaterThan(4.5);
      }
    });

    it('should use no sage-leaf text, no arbitrary values and no heavy shadows', () => {
      const markup = el().innerHTML;

      expect(markup).not.toContain('text-sage-leaf');
      for (const banned of ['shadow-lg', 'shadow-xl', 'shadow-md', 'shadow-sm', 'drop-shadow']) {
        expect(markup).not.toContain(banned);
      }
      // Cualquier valor entre corchetes: sombras literales, hex en linea, tamanos sueltos.
      expect(markup).not.toMatch(/[a-z]-\[/);
    });
  });

  // ─────────────────────── El enlace navega de verdad ───────────────────────
  describe('the closing link', () => {
    it('should be a real anchor pointing at a route the app declares', () => {
      expect(el().querySelectorAll('a').length).toBe(1);
      expect(link().tagName).toBe('A');
      // D-3: la pagina de proceso del frame no existe; `/colecciones` si.
      expect(link().getAttribute('href')).toBe('/colecciones');
    });

    it('should give the link a 44px target below xl', () => {
      expect(link().className.split(/\s+/)).toContain('max-xl:min-h-11');
    });

    it('should navigate when activated, and be reachable with the keyboard', async () => {
      link().focus();
      expect(document.activeElement).toBe(link());
      expect(link().className).toContain('focus-visible:outline-2');

      // `click()` es lo que el navegador sintetiza al pulsar Intro sobre un ancla.
      link().click();
      await fixture.whenStable();

      expect(router.url).toBe('/colecciones');
    });

    it('should not fall back to a non-anchor element carrying routerLink', () => {
      expect(el().querySelectorAll('[routerlink]:not(a), [tabindex]:not(a)').length).toBe(0);
    });
  });

  // ─────────────────────────── Texto, todo por Transloco ───────────────────────────
  describe('translations', () => {
    it('should render the section texts in the active language', () => {
      expect(heading().textContent!.trim()).toBe('El oficio como calma');
      expect(eyebrow().textContent!.trim()).toBe('Nuestro proceso');
      expect(quote().textContent).toContain('Trabajar con resina obliga a esperar');
      expect(el().textContent).toContain('Se elige la flor');
      expect(el().textContent).toContain('Se vierte la resina');
      expect(link().textContent!.trim()).toBe('Ver las piezas');
    });

    /**
     * Prueba el cambio en las **dos direcciones**: con `defaultLang` en `es`, pedir `es`
     * no cambiaria nada y el caso seguiria verde con el fichero `en` roto.
     */
    it('should translate every visible string when the language changes', async () => {
      const transloco = TestBed.inject(TranslocoService);
      expect(transloco.getActiveLang()).toBe('es');

      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(heading().textContent!.trim()).toBe('Craft as calm');
      expect(eyebrow().textContent!.trim()).toBe('Our process');
      expect(quote().textContent).toContain('Working with resin means waiting');
      expect(el().textContent).toContain('Choosing the flower');
      expect(el().textContent).toContain('Pouring the resin');
      expect(link().textContent!.trim()).toBe('See the pieces');
      expect(el().querySelector('img')!.getAttribute('alt')).toBe(
        'Dried lavender, pliers and a brush beside two resin pieces with gold leaf, on the workshop table',
      );

      transloco.setActiveLang('es');
      await fixture.whenStable();

      expect(heading().textContent!.trim()).toBe('El oficio como calma');
      expect(el().querySelector('img')!.getAttribute('alt')).toContain('Lavanda seca');
    });

    /**
     * Cero cadenas de interfaz en el marcado. No se comprueba leyendo el HTML —ahi las
     * cadenas ya estan interpoladas— sino al reves: en ingles **ningun texto visible** puede
     * seguir en espanol. Las unicas excepciones son las cifras «01» y «02», que son numeros y
     * no cambian de idioma.
     */
    it('should take every visible string from Transloco, with no copy left in the markup', async () => {
      const transloco = TestBed.inject(TranslocoService);
      const spanish = new Set<string>();

      const visible = () => {
        const walker = document.createTreeWalker(el(), NodeFilter.SHOW_TEXT);
        const texts: string[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent?.trim() ?? '';
          if (text.length > 0) texts.push(text);
        }
        return texts;
      };

      for (const text of visible()) spanish.add(text);
      expect(spanish.size).toBeGreaterThan(5);

      transloco.setActiveLang('en');
      await fixture.whenStable();

      for (const text of visible()) {
        if (/^\d+$/.test(text)) continue; // «01» y «02»
        expect(spanish.has(text)).withContext(text).toBeFalse();
      }

      transloco.setActiveLang('es');
      await fixture.whenStable();
    });
  });
});
