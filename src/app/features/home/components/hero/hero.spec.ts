import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';

import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { Hero } from './hero';

@Component({ template: '' })
class StubPage {}

/** Las dos rutas a las que apuntan los CTA, mas la de arranque. */
const testRoutes: Routes = [
  { path: '', component: StubPage },
  { path: 'colecciones', component: StubPage },
  { path: 'contacto', component: StubPage },
];

/** Punto de ruptura `lg` de Tailwind: por debajo, las clases `lg:` no se aplican. */
const LG = 1024;

/**
 * `rgb(84, 99, 76)` -> `[84, 99, 76]`. Sirve igual para `rgba(...)` y para la forma
 * `color(srgb 1 0 0 / 0.9)`, que es como Chrome serializa un color con modificador de
 * opacidad (`bg-surface-container-lowest/90`): ahi los canales van de 0 a 1.
 */
function channels(color: string): [number, number, number] {
  const parts = color.match(/[\d.]+(?:e-?\d+)?/g);
  if (!parts || parts.length < 3) throw new Error(`color no reconocido: ${color}`);
  const scale = color.startsWith('color(') ? 255 : 1;
  const [r, g, b] = parts.slice(0, 3).map((p) => Math.round(Number(p) * scale));
  return [r, g, b];
}

/**
 * Blanco al 90%. Chrome devuelve el modificador de opacidad de Tailwind v4 como
 * `oklab(0.999994 0.0000455678 0.0000200868 / 0.9)`: en oklab el blanco es L = 1 con los dos
 * ejes cromaticos a cero. Se acepta tambien la forma `rgba(255, 255, 255, 0.9)` por si el
 * navegador cambia de serializacion.
 */
function isWhiteAt90(color: string): boolean {
  const oklab = color.match(/^oklab\(([\d.e-]+) ([\d.e-]+) ([\d.e-]+) \/ ([\d.]+)\)$/);
  if (oklab) {
    const [, l, a, b, alpha] = oklab;
    return (
      Number(l) > 0.99 &&
      Math.abs(Number(a)) < 0.01 &&
      Math.abs(Number(b)) < 0.01 &&
      Number(alpha) === 0.9
    );
  }
  return /^rgba\(255,\s*255,\s*255,\s*0\.9\)$/.test(color);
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

/**
 * Monta un marcado en un **iframe de 1280px** y devuelve su documento.
 *
 * Karma corre con una ventana de 756px, asi que las clases `lg:` no llegan a aplicarse nunca:
 * medir el 6/6 en la ventana del test seria medir la pila de movil y dar por buena cualquier
 * reparticion de columnas. Un iframe tiene **su propia ventana grafica**, asi que las consultas
 * de medios se evaluan contra sus 1280px aunque la de fuera sea mas estrecha.
 */
async function renderAtDesktop(html: string): Promise<{ doc: Document; dispose: () => void }> {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'width:1280px;height:900px;border:0;position:absolute;left:-9999px';
  document.body.appendChild(frame);

  const doc = frame.contentDocument!;
  doc.open();
  doc.write('<!doctype html><html><head></head><body></body></html>');
  doc.close();

  // Las reglas se copian **ya resueltas**, no clonando los `<link>`: dentro de un iframe
  // escrito con `document.write` la base es `about:blank` y un href relativo no carga, que
  // es como este caso se quedo midiendo un documento sin una sola regla de estilo.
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

  // Comprobacion de que el CSS esta dentro de verdad: sin ella, un fallo de copia dejaria
  // los `expect` midiendo un documento desnudo y algunos pasarian por casualidad.
  const probe = doc.querySelector('section') as HTMLElement;
  if (doc.defaultView!.getComputedStyle(probe).maxWidth !== '1200px') {
    throw new Error('el iframe de escritorio se monto sin la hoja de estilos del proyecto');
  }

  return { doc, dispose: () => frame.remove() };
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
 * Espera a que la hoja de estilos de la aplicacion este **aplicada** antes de medir.
 *
 * Karma la sirve por `<link>`, asi que un caso puede llegar a medir un documento al que
 * todavia no se le ha aplicado: la caja sale con los valores por defecto del navegador
 * (padding 0, texto de 16px) y el test falla sin que nada este roto. Aparecio como fallo
 * intermitente de la suite completa, en el caso que mide la forma de los CTA.
 *
 * El sondeo usa **un elemento aparte con las mismas utilidades que se van a medir**, no el
 * componente: asi la espera no puede enmascarar un fallo real del marcado, porque la sonda
 * lleva las clases escritas a mano en este fichero.
 */
async function waitForProjectStyles(): Promise<void> {
  const probe = document.createElement('div');
  probe.className = 'max-w-content px-8 py-3.5 rounded text-label-md';
  document.body.appendChild(probe);

  const applied = () => {
    const s = getComputedStyle(probe);
    return s.maxWidth === '1200px' && s.paddingLeft === '32px' && s.fontSize === '14px';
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

describe('Hero', () => {
  let component: Hero;
  let fixture: ComponentFixture<Hero>;
  let router: Router;

  const el = () => fixture.nativeElement as HTMLElement;
  const ctas = () => Array.from(el().querySelectorAll('a')) as HTMLAnchorElement[];
  const section = () => el().querySelector('section') as HTMLElement;
  const paragraphs = () => Array.from(el().querySelectorAll('p')) as HTMLElement[];
  const figure = () => el().querySelector('figure') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Hero, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter(testRoutes)],
    }).compileComponents();

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(Hero);
    component = fixture.componentInstance;
    // Medir computado exige el componente en el documento, con la hoja de estilos de la
    // aplicacion cargada: las clases por si solas pasan aunque no emitan ni un byte de CSS.
    document.body.appendChild(el());
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => el().remove());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ─────────────────────────────── Tarea 2.2 ───────────────────────────────
  /**
   * Estos casos son los que **muerden**: si `RouterLink` sale de los `imports` de `hero.ts`,
   * `routerLink` vuelve a ser un atributo inerte, el ancla se queda sin `href` y fallan.
   * Comprobado quitando el import y ejecutando la suite, no deducido.
   */
  describe('CTAs that actually navigate (task 2.2)', () => {
    it('should render both CTAs as real anchors with an href', () => {
      const [collections, story] = ctas();

      expect(ctas().length).toBe(2);
      expect(collections.tagName).toBe('A');
      expect(collections.getAttribute('href')).toBe('/colecciones');
      expect(story.tagName).toBe('A');
      expect(story.getAttribute('href')).toBe('/contacto');
    });

    it('should navigate to the collections page when the primary CTA is clicked', async () => {
      // `click()` es lo que el navegador sintetiza al pulsar Intro sobre un ancla; un
      // `KeyboardEvent` fabricado no es de confianza y no dispara la accion por defecto.
      ctas()[0].click();
      await fixture.whenStable();

      expect(router.url).toBe('/colecciones');
    });

    it('should navigate to the contact page when the secondary CTA is clicked', async () => {
      ctas()[1].click();
      await fixture.whenStable();

      expect(router.url).toBe('/contacto');
    });

    it('should expose both CTAs to the keyboard with a visible focus ring', () => {
      for (const cta of ctas()) {
        cta.focus();
        expect(document.activeElement).toBe(cta);
        expect(cta.className).toContain('focus-visible:outline-2');
        expect(cta.className).toContain('focus-visible:outline-offset-2');
        expect(cta.className).toContain('focus-visible:outline-primary');
      }
    });

    it('should not fall back to a non-anchor element carrying routerLink', () => {
      const fakes = el().querySelectorAll('[routerlink]:not(a), [tabindex]:not(a)');
      expect(fakes.length).toBe(0);
    });
  });

  // ─────────────────────── Tarea 2.1: frame WEB, 6/6 ───────────────────────
  /**
   * Medidas de la tabla «1. Hero partido 6/6» de `design.md`, leidas del navegador y no de la
   * cadena de clases: una clase inexistente no emite CSS y un test de cadenas la aprueba igual.
   */
  describe('split 6/6 layout against the WEB frame (task 2.1)', () => {
    it('should wrap the section at 1200px with the safe margin and the frame paddings', async () => {
      const styles = getComputedStyle(section());

      expect(styles.maxWidth).toBe('1200px');
      // 16px por debajo de `md` (Karma mide 756px) y el margen seguro de 32px desde ahi.
      expect(styles.paddingLeft).toBe('16px');
      expect(styles.paddingRight).toBe('16px');
      expect(styles.paddingTop).toBe('32px');
      // Karma mide 756px de ancho: por debajo de `lg` el pie son 64px. Los 96px de escritorio
      // se comprueban en el caso del iframe, que si cruza el punto de ruptura.
      expect(window.innerWidth).toBeLessThan(LG);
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

    it('should stack both columns on a narrow viewport', () => {
      const grid = section().firstElementChild as HTMLElement;
      const columns = Array.from(grid.querySelectorAll(':scope > *'));

      expect(columns.length).toBe(2);
      // Apiladas: la segunda empieza por debajo de la primera, no a su lado.
      const [text, image] = columns.map((c) => c.getBoundingClientRect());
      expect(image.top).toBeGreaterThanOrEqual(text.bottom);
    });

    it('should split the desktop grid into two halves of 6 columns, not 7 and 5', async () => {
      const { doc, dispose } = await renderAtDesktop(el().innerHTML);

      try {
        const view = doc.defaultView!;
        const desktopSection = doc.querySelector('section') as HTMLElement;
        const grid = desktopSection.firstElementChild as HTMLElement;
        const columns = Array.from(grid.querySelectorAll(':scope > *'));

        // 12 pistas de rejilla y 48px de gap, como pide la tabla para `lg`.
        expect(view.getComputedStyle(grid).gridTemplateColumns.split(' ').length).toBe(12);
        expect(view.getComputedStyle(grid).columnGap).toBe('48px');
        expect(view.getComputedStyle(desktopSection).paddingBottom).toBe('96px');

        // Mitad y mitad de verdad, medido: con 7/5 la diferencia serian ~190px.
        const [text, image] = columns.map((c) => c.getBoundingClientRect().width);
        expect(text).toBeCloseTo(image, 0);
        // Y las dos al lado y centradas entre si, no apiladas: con `items-center` lo que
        // coincide es el centro vertical, no el borde superior.
        const [textBox, imageBox] = columns.map((c) => c.getBoundingClientRect());
        expect(imageBox.left).toBeGreaterThan(textBox.right);
        expect((textBox.top + textBox.bottom) / 2).toBeCloseTo(
          (imageBox.top + imageBox.bottom) / 2,
          0,
        );
      } finally {
        dispose();
      }
    });

    it('should head the column with an 8px dot and a 12px eyebrow', () => {
      const eyebrow = paragraphs()[0];
      const dot = eyebrow.querySelector('span') as HTMLElement;
      const dotBox = dot.getBoundingClientRect();

      expect(eyebrow.textContent!.trim()).toBe('Intención hecha a mano');
      expect(dotBox.width).toBeCloseTo(8, 1);
      expect(dotBox.height).toBeCloseTo(8, 1);
      expect(dot.getAttribute('aria-hidden')).toBe('true');
      expect(dot.textContent!.trim()).toBe('');

      const styles = getComputedStyle(eyebrow);
      expect(styles.fontSize).toBe('12px');
      expect(styles.fontWeight).toBe('800');
      expect(styles.textTransform).toBe('uppercase');
      // tracking ancho: 0.1em (tracking-widest del frame) sobre 12px
      expect(parseFloat(styles.letterSpacing)).toBeCloseTo(1.2, 1);
    });

    it('should render a single h1 at 32px, 48px bold from md', async () => {
      const headings = el().querySelectorAll('h1');
      expect(headings.length).toBe(1);
      expect(getComputedStyle(headings[0]).fontSize).toBe('32px');

      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const styles = doc.defaultView!.getComputedStyle(doc.querySelector('h1')!);
        expect(styles.fontSize).toBe('48px');
        expect(styles.fontWeight).toBe('700');
        expect(parseFloat(styles.lineHeight) / 48).toBeCloseTo(1.08, 2);
      } finally {
        dispose();
      }
    });

    /**
     * Los huecos verticales entre bloques del frame: la columna es `space-y-6` (24px) y dos
     * bloques llevan relleno propio (`pt-2` el de los CTA, `pt-6` el de las cifras), de modo
     * que entre la entradilla y los CTA hay 32px y entre los CTA y las cifras, 48. El titulo y
     * el subtitulo van agrupados en un `space-y-3`: 12px.
     *
     * Ningun caso medía esto, y los CTA estuvieron a 8px de la entradilla con la puerta en
     * verde: la tabla de `design.md` decia «CTA 8px arriba» y omitia los 24px de la columna.
     */
    it('should space the text blocks as the frame does, not just pad them', () => {
      const column = el().querySelector('h1')!.parentElement as HTMLElement;
      const [eyebrow, title, subtitle, lead, ctaBox, stats] = Array.from(
        column.children,
      ) as HTMLElement[];
      expect(column.children.length).toBe(6);

      const gap = (above: HTMLElement, below: HTMLElement) =>
        below.getBoundingClientRect().top - above.getBoundingClientRect().bottom;

      expect(gap(eyebrow, title)).toBeCloseTo(24, 0);
      expect(gap(title, subtitle)).toBeCloseTo(12, 0);
      expect(gap(subtitle, lead)).toBeCloseTo(24, 0);
      expect(gap(lead, ctaBox)).toBeCloseTo(32, 0);
      expect(gap(ctaBox, stats)).toBeCloseTo(48, 0);
    });

    it('should render the new subtitle at 24px italic weight 300', () => {
      const subtitle = paragraphs()[1];
      const styles = getComputedStyle(subtitle);

      expect(subtitle.textContent!.trim()).toBe(
        'Flores reales preservadas en resina, con calma botánica.',
      );
      expect(styles.fontSize).toBe('24px');
      expect(styles.fontStyle).toBe('italic');
      expect(styles.fontWeight).toBe('300');
    });

    it('should render the lead in body-lg weight 300 within 448px (D-8)', () => {
      const lead = paragraphs()[2];
      const styles = getComputedStyle(lead);

      expect(lead.textContent).toContain('artesana autodidacta');
      expect(styles.fontSize).toBe('18px');
      expect(styles.fontWeight).toBe('300');
      // `max-w-lead`. `max-w-lg` NO vale aqui: --spacing-lg ensombrece al contenedor y
      // compilaria a 48px, dejando la entradilla en una columna de dos letras.
      expect(styles.maxWidth).toBe('448px');
    });

    /**
     * Se mide en el iframe y no en el componente vivo. En la suite completa este caso fallaba
     * una de cada cuatro pasadas con padding 0 y texto de 16px, que son los valores que Chrome
     * devuelve para un elemento **fuera del documento**: la cadena de clases estaba entera y
     * una sonda con esas mismas utilidades daba 32px en el mismo instante, asi que lo que
     * fallaba era el estado del documento compartido entre 549 tests, no el marcado. El iframe
     * trae su propio documento y su propia copia del CSS, y aborta si el CSS no esta.
     */
    it('should shape both CTAs as the frame asks: 32/14px padding and a 4px radius', async () => {
      const { doc, dispose } = await renderAtDesktop(el().innerHTML);

      try {
        const view = doc.defaultView!;
        for (const cta of Array.from(doc.querySelectorAll('a'))) {
          const styles = view.getComputedStyle(cta);
          expect(styles.paddingLeft).withContext(cta.className).toBe('32px');
          expect(styles.paddingRight).toBe('32px');
          expect(styles.paddingTop).toBe('14px');
          expect(styles.paddingBottom).toBe('14px');
          expect(styles.borderRadius).toBe('4px');
          expect(styles.fontSize).toBe('14px');
          expect(styles.textTransform).toBe('uppercase');
        }
      } finally {
        dispose();
      }
    });

    it('should lay the three figures out in a 3-column grid, not a row with rules', () => {
      const stats = el().querySelector('.grid-cols-3') as HTMLElement;
      const figures = stats.querySelectorAll(':scope > div');

      expect(figures.length).toBe(3);
      expect(getComputedStyle(stats).gridTemplateColumns.split(' ').length).toBe(3);
      expect(getComputedStyle(stats).columnGap).toBe('16px');
      // El filete superior y los separadores verticales eran de la pantalla descartada.
      expect(getComputedStyle(stats).borderTopWidth).toBe('0px');

      const values = Array.from(figures).map((f) => f.querySelector('p')!.textContent!.trim());
      expect(values).toEqual(['100%', '01/01', 'Madrid']);

      const labels = Array.from(figures).map((f) => f.querySelectorAll('p')[1].textContent!.trim());
      expect(labels).toEqual(['Flores reales', 'Piezas irrepetibles', 'Taller propio']);

      expect(getComputedStyle(figures[0].querySelector('p')!).fontSize).toBe('24px');
      expect(getComputedStyle(figures[0].querySelectorAll('p')[1]).fontSize).toBe('12px');
    });
  });

  describe('image column with the overlaid plate (task 2.1)', () => {
    it('should render one single photograph, in 4/5, with NgOptimizedImage', () => {
      const images = Array.from(el().querySelectorAll('img')) as HTMLImageElement[];

      // El mosaico de dos fotos, la tarjeta girada y el sello eran del frame equivocado.
      expect(images.length).toBe(1);
      // `NgOptimizedImage` es quien copia `ngSrc` a `src` y quien pone `loading`: un
      // `<img src>` escrito a mano no tendria el atributo.
      expect(images[0].getAttribute('src')).toContain('images/home/rc-hero-background.png');
      expect(images[0].getAttribute('loading')).toBe('eager');
      expect(images[0].getAttribute('fetchpriority')).toBe('high');
      expect(images[0].getAttribute('alt')).toBe(
        'Colgante redondo de resina con una margarita seca y borde dorado, sobre un lino atravesado por la luz del sol',
      );

      const box = figure().getBoundingClientRect();
      expect(box.width / box.height).toBeCloseTo(0.8, 2);
      expect(getComputedStyle(figure()).borderRadius).toBe('8px');
      expect(getComputedStyle(figure()).overflow).toBe('hidden');
    });

    it('should overlay the plate 24px from the three sides, blurred and padded 16px', () => {
      const plate = el().querySelector('figcaption') as HTMLElement;
      const styles = getComputedStyle(plate);

      expect(styles.position).toBe('absolute');
      expect(styles.bottom).toBe('24px');
      expect(styles.left).toBe('24px');
      expect(styles.right).toBe('24px');
      expect(styles.padding).toBe('16px');
      expect(styles.borderRadius).toBe('4px');
      expect(styles.backdropFilter).toContain('blur');
      // Blanco al 90%, no opaco: la foto se ve por debajo. Chrome serializa el modificador
      // de opacidad de Tailwind v4 como `oklab(L a b / alpha)`, no como `rgba(...)`.
      expect(isWhiteAt90(styles.backgroundColor))
        .withContext(styles.backgroundColor)
        .toBeTrue();

      const [label, text] = Array.from(plate.querySelectorAll('p'));
      expect(getComputedStyle(label).fontSize).toBe('12px');
      expect(getComputedStyle(text).fontSize).toBe('16px');
      expect(getComputedStyle(text).fontStyle).toBe('italic');
      expect(getComputedStyle(text).fontWeight).toBe('600');
    });

    it('should not claim a piece number it cannot back', () => {
      // El frame escribe «Pieza Unica No. 41»: un inventario concreto que nadie ha verificado.
      expect(el().textContent).not.toMatch(/No\.\s*\d+/);
      expect(el().textContent).not.toMatch(/\bN[.º°]\s*\d+/);
    });
  });

  // ─────────────────────────────── Tarea 2.3 ───────────────────────────────
  describe('contrast and borders the frame gets wrong (task 2.3)', () => {
    it('should give the subtitle a contrast ratio above 4.5:1 over the canvas', () => {
      const subtitle = paragraphs()[1];
      const color = getComputedStyle(subtitle).color;
      const canvas = tokenColor('bg-surface');

      // `sage-leaf` da 2,77:1 aqui; `secondary` (#54634c) sube a 6,1:1 conservando el verde.
      expect(channels(color)).toEqual([84, 99, 76]);
      expect(contrast(color, canvas)).toBeGreaterThan(4.5);
    });

    /**
     * En el iframe por la misma razon que el caso de la forma de los CTA: midiendo sobre el
     * documento vivo fallaba una de cada tres pasadas completas, leyendo los valores que Chrome
     * da a un elemento desanclado. Lo encontro el grupo 3 cuando su commit se cayo por este
     * caso, no por el suyo.
     */
    it('should draw the secondary CTA border with a border, not with a shadow', async () => {
      const { doc, dispose } = await renderAtDesktop(el().innerHTML);

      try {
        const secondary = doc.querySelectorAll('a')[1];
        const styles = doc.defaultView!.getComputedStyle(secondary);

        // Un `shadow-[0_0_0_1px_#2c3528]` dejaria `borderWidth` en 0 y `boxShadow` con valor.
        expect(styles.boxShadow).toBe('none');
        expect(styles.borderStyle).toBe('solid');
        expect(styles.borderTopWidth).toBe('1px');
        expect(channels(styles.borderTopColor)).toEqual([44, 53, 40]);
        // 10,6:1 sobre marfil, muy por encima del 3:1 que la SC 1.4.11 pide a un control.
        expect(contrast(styles.borderTopColor, tokenColor('bg-surface'))).toBeGreaterThan(3);
      } finally {
        dispose();
      }
    });

    it('should never use sage-leaf as a text colour, nor arbitrary or heavy shadows', () => {
      const markup = el().innerHTML;

      expect(markup).not.toContain('text-sage-leaf');
      for (const banned of ['shadow-lg', 'shadow-xl', 'shadow-md', 'shadow-sm', 'drop-shadow']) {
        expect(markup).not.toContain(banned);
      }
      // Cualquier valor entre corchetes: sombras literales, hex en linea, tamanos sueltos.
      expect(markup).not.toMatch(/[a-z]-\[/);
      expect(markup).not.toContain('border-deep-moss/30');
    });
  });

  describe('translations', () => {
    it('should render the hero texts in the active language', () => {
      expect(el().querySelector('h1')!.textContent).toContain('Belleza');
      expect(el().querySelector('h1 em')!.textContent).toBe('etérea');
      expect(el().textContent).toContain('Ver colecciones');
      expect(el().textContent).toContain('Escríbenos');
      expect(el().textContent).toContain('Pieza única');
    });

    /**
     * Prueba el cambio de idioma en las **dos direcciones**. Con `defaultLang` en `es`, pedir
     * `setActiveLang('es')` no cambia nada y el caso seguiria verde con el fichero `en` roto:
     * la sonda tiene que ser el idioma que **no** es el de arranque.
     */
    it('should translate the hero texts when the language changes', async () => {
      const transloco = TestBed.inject(TranslocoService);

      expect(transloco.getActiveLang()).toBe('es');

      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(el().querySelector('h1')!.textContent).toContain('Wearable');
      expect(el().querySelector('h1')!.textContent).not.toContain('Belleza');
      expect(el().querySelector('h1 em')!.textContent).toBe('ethereal');
      expect(el().querySelector('img')!.getAttribute('alt')).toBe(
        'Round resin pendant with a dried daisy and a gold rim, on linen crossed by sunlight',
      );
      expect(el().textContent).toContain('Real flowers preserved in resin');
      expect(el().textContent).toContain('One of a kind');
      expect(el().textContent).toContain('View collections');
      expect(el().textContent).toContain('Write to us');
      expect(el().textContent).toContain('Real flowers');

      transloco.setActiveLang('es');
      await fixture.whenStable();

      expect(el().querySelector('h1')!.textContent).toContain('Belleza');
      expect(el().querySelector('img')!.getAttribute('alt')).toContain('margarita seca');
      expect(el().textContent).toContain('Ver colecciones');
      expect(el().textContent).toContain('Escríbenos');
      expect(el().textContent).toContain('Flores reales');
    });
  });
});
