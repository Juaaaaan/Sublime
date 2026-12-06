import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { GuaranteesBand } from './guarantees-band';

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

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

function tokenColor(className: string): string {
  const probe = document.createElement('div');
  probe.className = className;
  document.body.appendChild(probe);
  const color = getComputedStyle(probe).backgroundColor;
  probe.remove();
  return color;
}

/**
 * Monta un marcado en un **iframe de 1280px**: Karma corre a 756px y las clases `lg:` no se
 * aplicarian nunca. El CSS se copia ya resuelto; la sonda aborta si no llego la hoja.
 */
async function renderAtDesktop(html: string): Promise<{ doc: Document; dispose: () => void }> {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'width:1280px;height:1600px;border:0;position:absolute;left:-9999px';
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

describe('GuaranteesBand', () => {
  let component: GuaranteesBand;
  let fixture: ComponentFixture<GuaranteesBand>;

  const el = () => fixture.nativeElement as HTMLElement;
  const section = () => el().querySelector('section') as HTMLElement;
  const card = () => section().firstElementChild as HTMLElement;
  const list = () => el().querySelector('ul') as HTMLElement;
  const items = () => Array.from(el().querySelectorAll('li')) as HTMLElement[];
  const titles = () => Array.from(el().querySelectorAll('h3')) as HTMLElement[];
  const texts = () => Array.from(el().querySelectorAll('li p')) as HTMLElement[];
  const iconBoxes = () => Array.from(el().querySelectorAll('li > span')) as HTMLElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuaranteesBand, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(GuaranteesBand);
    component = fixture.componentInstance;
    document.body.appendChild(el());
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => el().remove());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should head the three h3 with a translated h2 that only a screen reader sees', () => {
    const headings = Array.from(el().querySelectorAll('h2, h3')) as HTMLElement[];

    // El h2 va primero: los tres h3 cuelgan de el y no del h2 de la seccion anterior.
    expect(headings.map((h) => h.tagName)).toEqual(['H2', 'H3', 'H3', 'H3']);
    expect(headings[0].textContent!.trim()).toBe('Nuestro compromiso');
    // `sr-only`: recortado a 1px y fuera de flujo, sin ocupar hueco en la tarjeta.
    const styles = getComputedStyle(headings[0]);
    expect(styles.position).toBe('absolute');
    expect(styles.width).toBe('1px');
    expect(styles.height).toBe('1px');
  });

  describe('layout against the WEB frame', () => {
    it('should wrap the section at 1200px with 48px above and 80px below', async () => {
      const s = getComputedStyle(section());
      expect(s.maxWidth).toBe('1200px');
      // 16px por debajo de `md` (Karma mide 756px) y el margen seguro de 32px desde ahi.
      expect(s.paddingLeft).toBe('16px');
      expect(s.paddingRight).toBe('16px');
      expect(s.paddingTop).toBe('48px');
      expect(s.paddingBottom).toBe('80px');

      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const wide = doc.defaultView!.getComputedStyle(doc.querySelector('section')!);
        expect(wide.paddingLeft).toBe('32px');
        expect(wide.paddingRight).toBe('32px');
      } finally {
        dispose();
      }
    });

    it('should put the three items inside one card of surface-container-low', () => {
      const s = getComputedStyle(card());
      expect(card()).toBe(list().parentElement!);
      expect(channels(s.backgroundColor)).toEqual(channels(tokenColor('bg-surface-container-low')));
      expect(s.borderRadius).toBe('8px');
      // 16px por debajo de `md` (Karma mide 756px).
      expect(s.paddingTop).toBe('16px');
      expect(s.paddingLeft).toBe('16px');
      expect(items().length).toBe(3);
      // las tres filas viven dentro de la tarjeta, no sueltas en la seccion
      for (const li of items()) expect(card().contains(li)).toBeTrue();
    });

    it('should raise the card padding to 48px and lay out 3 columns with a 32px gap at lg', async () => {
      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const view = doc.defaultView!;
        const c = doc.querySelector('section')!.firstElementChild as HTMLElement;
        expect(view.getComputedStyle(c).paddingTop).toBe('48px');
        expect(view.getComputedStyle(c).paddingRight).toBe('48px');

        const ul = doc.querySelector('ul') as HTMLElement;
        expect(view.getComputedStyle(ul).gridTemplateColumns.split(' ').length).toBe(3);
        expect(view.getComputedStyle(ul).columnGap).toBe('32px');

        const boxes = Array.from(doc.querySelectorAll('li')).map((li) => li.getBoundingClientRect());
        expect(boxes[0].top).toBe(boxes[1].top);
        expect(boxes[0].top).toBe(boxes[2].top);
        expect(boxes[1].left - boxes[0].right).toBeCloseTo(32, 0);
      } finally {
        dispose();
      }
    });

    it('should stack the items on a narrow viewport', () => {
      expect(window.innerWidth).toBeLessThan(768);
      const [a, b] = items().map((li) => li.getBoundingClientRect());
      expect(b.top).toBeGreaterThanOrEqual(a.bottom);
    });

    it('should place a 48x48 icon box with 4px radius to the LEFT of the text, 16px away', () => {
      for (const [i, box] of iconBoxes().entries()) {
        const s = getComputedStyle(box);
        const rect = box.getBoundingClientRect();
        const textRect = titles()[i].parentElement!.getBoundingClientRect();
        expect(rect.width).toBe(48);
        expect(rect.height).toBe(48);
        expect(s.borderRadius).toBe('4px');
        expect(channels(s.backgroundColor)).toEqual(channels(tokenColor('bg-surface-container-lowest')));
        // a la izquierda, no encima: misma fila y gap de 16px
        expect(rect.right).toBeLessThanOrEqual(textRect.left);
        expect(textRect.left - rect.right).toBeCloseTo(16, 0);
        expect(textRect.top).toBeLessThan(rect.bottom);
      }
    });

    it('should set the title at 18px/600 and the text at 14px, 4px below', () => {
      for (const t of titles()) {
        const s = getComputedStyle(t);
        expect(s.fontSize).toBe('18px');
        expect(s.fontWeight).toBe('600');
      }
      for (const p of texts()) {
        const s = getComputedStyle(p);
        expect(s.fontSize).toBe('14px');
        expect(s.marginTop).toBe('4px');
      }
      expect(titles().length).toBe(3);
      expect(texts().length).toBe(3);
    });
  });

  describe('icons', () => {
    it('should draw inline decorative SVG, hidden from assistive technology', () => {
      const svgs = Array.from(el().querySelectorAll('svg'));
      expect(svgs.length).toBe(3);
      for (const svg of svgs) {
        expect(iconBoxes().some((box) => box.contains(svg))).toBeTrue();
        expect(svg.querySelectorAll('path').length).toBeGreaterThan(0);
        for (const path of Array.from(svg.querySelectorAll('path'))) {
          expect(path.getAttribute('d')!.length).toBeGreaterThan(5);
        }
        expect(getComputedStyle(svg).width).toBe('24px');
      }
      for (const box of iconBoxes()) expect(box.getAttribute('aria-hidden')).toBe('true');
      // el significado va en el texto: ninguna imagen ni nombre accesible en los iconos
      expect(el().querySelectorAll('img, [role="img"], svg title').length).toBe(0);
    });
  });

  describe('honest copy', () => {
    it('should promise nothing the shop has not confirmed', () => {
      const text = el().textContent!.toLowerCase();
      for (const claim of ['madrid', 'certificad', 'plástic', 'plastic', '100', 'gratis', 'free']) {
        expect(text).withContext(claim).not.toContain(claim);
      }
    });

    it('should carry no link at all', () => {
      expect(el().querySelectorAll('a').length).toBe(0);
    });
  });

  describe('colour', () => {
    it('should keep titles and texts above 4.5:1 on the card', () => {
      const bg = getComputedStyle(card()).backgroundColor;
      for (const node of [...titles(), ...texts()]) {
        expect(contrast(getComputedStyle(node).color, bg)).withContext(node.textContent!).toBeGreaterThan(4.5);
      }
    });

    it('should keep the icon strokes above 3:1 on their white box (SC 1.4.11)', () => {
      for (const box of iconBoxes()) {
        const stroke = getComputedStyle(box.querySelector('svg')!).stroke;
        expect(contrast(stroke, getComputedStyle(box).backgroundColor)).toBeGreaterThan(3);
      }
    });

    it('should use no sage-leaf text, no heavy shadow and no bracketed value', () => {
      const html = el().innerHTML;
      expect(html).not.toMatch(/text-sage-leaf/);
      expect(html).not.toMatch(/shadow-(sm|md|lg|xl)/);
      expect(html).not.toMatch(/[a-z]-\[/);
    });
  });

  describe('translations', () => {
    it('should render the texts in Spanish and English', async () => {
      expect(titles().map((t) => t.textContent!.trim())).toEqual([
        'Entrega',
        'Embalaje',
        'Trato directo',
      ]);

      const transloco = TestBed.inject(TranslocoService);
      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(titles().map((t) => t.textContent!.trim())).toEqual([
        'Delivery',
        'Packaging',
        'Direct contact',
      ]);

      transloco.setActiveLang('es');
      await fixture.whenStable();
    });

    it('should leave no visible string behind when the language changes', async () => {
      const transloco = TestBed.inject(TranslocoService);
      const visible = () => {
        const walker = document.createTreeWalker(el(), NodeFilter.SHOW_TEXT);
        const out: string[] = [];
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const t = n.textContent?.trim() ?? '';
          if (t) out.push(t);
        }
        return out;
      };
      const spanish = new Set(visible());
      expect(spanish.size).toBe(7); // 3 titulos, 3 textos y el h2 oculto

      transloco.setActiveLang('en');
      await fixture.whenStable();
      for (const t of visible()) expect(spanish.has(t)).withContext(t).toBeFalse();

      transloco.setActiveLang('es');
      await fixture.whenStable();
    });
  });
});
