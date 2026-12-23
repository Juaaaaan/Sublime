import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, Routes, provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { routes as appRoutes } from '../../../../app.routes';
import { TRANSLOCO_CONST_CONFIG } from '../../../../shared/consts/translations/transloco.const';
import { Workshop } from './workshop';

@Component({ template: '' })
class StubPage {}

const testRoutes: Routes = [
  { path: '', component: StubPage },
  { path: 'contacto', component: StubPage },
  { path: 'stock', component: StubPage },
];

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

/** Todas las URL que `app.routes.ts` declara, sin el comodin (que redirige a la portada). */
function declaredUrls(children: Routes, parent = ''): string[] {
  return children.flatMap((route) => {
    if (route.path === '**') return [];
    const url = `${parent}/${route.path ?? ''}`.replace(/\/+$/, '') || '/';
    return [url, ...declaredUrls(route.children ?? [], url === '/' ? '' : url)];
  });
}

describe('Workshop', () => {
  let component: Workshop;
  let fixture: ComponentFixture<Workshop>;
  let router: Router;

  const el = () => fixture.nativeElement as HTMLElement;
  const section = () => el().querySelector('section') as HTMLElement;
  const eyebrow = () => el().querySelector('header p') as HTMLElement;
  const heading = () => el().querySelector('h2') as HTMLElement;
  const lead = () => el().querySelectorAll('header p')[1] as HTMLElement;
  const gallery = () => el().querySelector('[data-testid="workshop-gallery"]') as HTMLElement;
  const frames = () => Array.from(gallery().querySelectorAll<HTMLElement>('[data-frame]'));
  const ctas = () => Array.from(el().querySelectorAll('a')) as HTMLAnchorElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Workshop, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter(testRoutes)],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(Workshop);
    component = fixture.componentInstance;
    document.body.appendChild(el());
    await fixture.whenStable();
    await waitForProjectStyles();
    // Karma no puede pedir movimiento reducido: la rejilla se mide sin el relato, que tiene
    // sus pruebas de navegador (`e2e/workshop-story.spec.ts`).
    gallery().classList.remove('workshop-story');
  });

  afterEach(() => el().remove());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('layout against the WEB frame', () => {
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

    it('should raise the vertical padding to 96px at lg', async () => {
      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const styles = doc.defaultView!.getComputedStyle(doc.querySelector('section')!);
        expect(styles.paddingTop).toBe('96px');
        expect(styles.paddingBottom).toBe('96px');
      } finally {
        dispose();
      }
    });

    it('should head the section with a 12px eyebrow, a 28px title (48px from md) and an italic lead', async () => {
      const e = getComputedStyle(eyebrow());
      expect(e.fontSize).toBe('12px');
      expect(e.fontWeight).toBe('700');
      expect(e.textTransform).toBe('uppercase');
      expect(parseFloat(e.letterSpacing)).toBeCloseTo(1.2, 1);

      expect(el().querySelectorAll('h2').length).toBe(1);
      const h = getComputedStyle(heading());
      expect(h.fontSize).toBe('28px');

      // `space-y-2` del bloque izquierdo: 8px entre antecabeza, h2 y entradilla (no 24).
      const gap = (above: HTMLElement, below: HTMLElement) =>
        below.getBoundingClientRect().top - above.getBoundingClientRect().bottom;
      expect(gap(eyebrow(), heading())).toBeCloseTo(8, 0);
      expect(gap(heading(), lead())).toBeCloseTo(8, 0);

      const l = getComputedStyle(lead());
      // 576px del `max-w-xl` del frame: `max-w-lead-lg`, porque `max-w-xl` aqui son 80px.
      expect(l.maxWidth).toBe('576px');
      expect(l.fontSize).toBe('18px');
      expect(l.fontStyle).toBe('italic');
      expect(l.fontWeight).toBe('300');

      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const wide = doc.defaultView!.getComputedStyle(doc.querySelector('h2')!);
        expect(wide.fontSize).toBe('48px');
        expect(wide.fontWeight).toBe('700');
      } finally {
        dispose();
      }
    });

    it('should leave 48px between the header and the gallery', () => {
      const header = el().querySelector('header') as HTMLElement;
      expect(getComputedStyle(header).marginBottom).toBe('48px');
    });

    it('should draw four frames with the four proportions of the frame', async () => {
      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const grid = doc.querySelector('[data-testid="workshop-gallery"]') as HTMLElement;
        const boxes = Array.from(grid.querySelectorAll<HTMLElement>('[data-frame]'));
        expect(boxes.length).toBe(4);

        const ratios = boxes.map((b) => {
          const r = b.getBoundingClientRect();
          return r.width / r.height;
        });
        expect(ratios[0]).toBeCloseTo(16 / 10, 2);
        expect(ratios[1]).toBeCloseTo(4 / 3, 2);
        expect(ratios[2]).toBeCloseTo(1, 2);
        expect(ratios[3]).toBeCloseTo(16 / 10, 2);

        for (const b of boxes) {
          const s = doc.defaultView!.getComputedStyle(b);
          expect(s.borderRadius).toBe('8px');
          expect(channels(s.backgroundColor)).toEqual(channels(tokenColor('bg-surface-container-low')));
        }
      } finally {
        dispose();
      }
    });

    it('should split the 12-column grid 7/5 and 5/7 with a 24px gap', async () => {
      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const grid = doc.querySelector('[data-testid="workshop-gallery"]') as HTMLElement;
        const view = doc.defaultView!;
        const boxes = Array.from(grid.querySelectorAll('[data-frame]'), (b) => b.getBoundingClientRect());

        expect(view.getComputedStyle(grid).gridTemplateColumns.split(' ').length).toBe(12);
        expect(view.getComputedStyle(grid).columnGap).toBe('24px');

        // 7 columnas + 6 huecos frente a 5 + 4: la razon exacta con 1136px de contenido
        const col = (1136 - 11 * 24) / 12;
        expect(boxes[0].width).toBeCloseTo(7 * col + 6 * 24, 0);
        expect(boxes[1].width).toBeCloseTo(5 * col + 4 * 24, 0);
        expect(boxes[2].width).toBeCloseTo(boxes[1].width, 0);
        expect(boxes[3].width).toBeCloseTo(boxes[0].width, 0);
        // Fila 1 = 7+5, fila 2 = 5+7
        expect(boxes[1].left).toBeGreaterThan(boxes[0].right);
        expect(boxes[2].top).toBeGreaterThan(boxes[0].top);
        expect(boxes[2].left).toBeCloseTo(boxes[0].left, 0);
      } finally {
        dispose();
      }
    });

    it('should stack the frames on a narrow viewport', () => {
      expect(window.innerWidth).toBeLessThan(1024);
      const [a, b] = frames().map((f) => f.getBoundingClientRect());
      expect(b.top).toBeGreaterThanOrEqual(a.bottom);
      expect(getComputedStyle(gallery()).gap).toContain('24px');
    });

    it('should centre two CTA 48px below the gallery with a 16px gap', async () => {
      const { doc, dispose } = await renderAtDesktop(el().innerHTML);
      try {
        const [first, second] = Array.from(doc.querySelectorAll('a')).map((a) =>
          a.getBoundingClientRect(),
        );
        expect(first.top).toBe(second.top);
        expect(second.left - first.right).toBeCloseTo(16, 0);
        const gal = doc.querySelector('[data-testid="workshop-gallery"]')!.getBoundingClientRect();
        expect(first.top - gal.bottom).toBeCloseTo(48, 0);
        // centrados en la seccion
        expect((first.left + second.right) / 2).toBeCloseTo(640, 0);
      } finally {
        dispose();
      }
    });
  });

  describe('scroll story', () => {
    it('should pair each frame with its translated caption, in order', () => {
      const captions = Array.from(gallery().querySelectorAll('.workshop-caption'));

      expect(captions.length).toBe(frames().length);
      for (const [i, caption] of captions.entries()) {
        expect(caption.getAttribute('data-step')).toBe(String(i));
        expect(caption.textContent).not.toContain('workshop.story');
      }
      expect(frames().map((f) => f.classList.contains('is-active'))).toEqual([
        true,
        false,
        false,
        false,
      ]);
    });

    it('should show the frame of the step that crosses the line, and stop watching after', async () => {
      // El observador real depende de la ventana de Karma: se sustituye por uno que se dispara a mano.
      let notify!: IntersectionObserverCallback;
      const observed: Element[] = [];
      const disconnect = jasmine.createSpy('disconnect');
      (spyOn(window, 'IntersectionObserver') as jasmine.Spy).and.callFake(function (
        callback: IntersectionObserverCallback,
      ) {
        notify = callback;
        return { observe: (el: Element) => observed.push(el), disconnect };
      });
      const other = TestBed.createComponent(Workshop);
      await other.whenStable();
      const root = other.nativeElement as HTMLElement;
      const active = () =>
        Array.from(root.querySelectorAll('[data-frame]'), (f) => f.classList.contains('is-active'));

      expect(observed.length).toBe(4);
      notify(
        [
          { isIntersecting: false, target: observed[1] },
          { isIntersecting: true, target: observed[2] },
        ] as unknown as IntersectionObserverEntry[],
        {} as IntersectionObserver,
      );
      await other.whenStable();
      expect(active()).toEqual([false, false, true, false]);

      other.destroy();
      expect(disconnect).toHaveBeenCalled();
    });
  });

  describe('gallery photos', () => {
    const images = () => Array.from(gallery().querySelectorAll('img'));
    const alts = () => images().map((img) => img.getAttribute('alt')!);

    it('should fill each frame with its own lazy local photo, none of them focusable', () => {
      expect(images().map((img) => img.getAttribute('src'))).toEqual([
        'images/home/rc-taller-sala.webp',
        'images/home/rc-taller-manos.webp',
        'images/home/rc-taller-pegatinas.webp',
        'images/home/rc-taller-grupo.webp',
      ]);
      for (const [i, img] of images().entries()) {
        expect(img.parentElement).toBe(frames()[i]);
        expect(img.getAttribute('loading')).toBe('lazy');
        expect(getComputedStyle(img).position).toBe('absolute');
        expect(getComputedStyle(frames()[i]).position).toBe('relative');
        expect(frames()[i].hasAttribute('aria-hidden')).toBeFalse();
      }
      expect(gallery().querySelectorAll('a, button, [tabindex]').length).toBe(0);
    });

    it('should translate every alternative text and state no city, date or group size', async () => {
      const spanish = alts();
      expect(new Set(spanish).size).toBe(4);
      const transloco = TestBed.inject(TranslocoService);
      transloco.setActiveLang('en');
      await fixture.whenStable();
      const english = alts();
      transloco.setActiveLang('es');
      await fixture.whenStable();

      for (const [i, alt] of english.entries()) {
        expect(alt).not.toBe(spanish[i]);
        expect(alt).not.toContain('workshop.gallery');
      }
      for (const alt of [...spanish, ...english]) {
        expect(alt).not.toMatch(/madrid|\d|plazas|seis|siete|six|seven/i);
      }
    });
  });

  describe('links', () => {
    it('should render both CTA as real anchors that navigate and take focus', async () => {
      const links = ctas();
      expect(links.map((a) => a.tagName)).toEqual(['A', 'A']);
      expect(links.map((a) => a.getAttribute('href'))).toEqual(['/contacto', '/stock']);

      links[1].focus();
      expect(document.activeElement).toBe(links[1]);
      links[1].click();
      await fixture.whenStable();
      expect(router.url).toBe('/stock');
    });

    it('should not link to any route that app.routes.ts does not declare', () => {
      const urls = declaredUrls(appRoutes);
      for (const a of ctas()) {
        const path = a.getAttribute('href')!.split(/[?#]/)[0];
        expect(urls).withContext(path).toContain(path);
      }
    });

    /**
     * El frame trae un enlace a Instagram con una cuenta que inventó su IA. La seccion no lleva
     * ningun enlace externo: la cuenta de la tienda vive solo en el pie.
     */
    it('should publish no external link and no account', () => {
      expect(el().querySelectorAll('a[href^="http"], a[href^="//"], a[target]').length).toBe(0);
      expect(el().textContent!.toLowerCase()).not.toContain('instagram');
      expect(el().textContent).not.toContain('@');
      expect(el().innerHTML.toLowerCase()).not.toMatch(/sublime\.?craftart/);
    });

    it('should not promise a workshop service nobody has confirmed', () => {
      const text = el().textContent!.toLowerCase();
      for (const claim of ['madrid', 'plazas', 'fecha', 'participantes', 'reserva', 'té', 'tea']) {
        expect(text).withContext(claim).not.toMatch(new RegExp(`\\b${claim}\\b`));
      }
    });
  });

  describe('forms and colour', () => {
    it('should shape the primary CTA like the hero and the secondary with a real border', () => {
      const [primary, secondary] = ctas().map((a) => getComputedStyle(a));
      expect(primary.paddingLeft).toBe('32px');
      expect(primary.paddingTop).toBe('14px');
      expect(primary.borderRadius).toBe('4px');
      expect(primary.fontSize).toBe('14px');
      expect(channels(primary.backgroundColor)).toEqual(channels(tokenColor('bg-deep-moss')));

      expect(secondary.borderTopWidth).toBe('1px');
      expect(secondary.borderTopStyle).toBe('solid');
      expect(secondary.boxShadow).toBe('none');
      // el limite del control pide 3:1 (SC 1.4.11)
      expect(contrast(secondary.borderTopColor, tokenColor('bg-surface'))).toBeGreaterThan(3);
    });

    it('should keep every text above 4.5:1, with the eyebrow and lead in text-secondary', () => {
      const bg = tokenColor('bg-surface');
      for (const node of [eyebrow(), heading(), lead()]) {
        expect(contrast(getComputedStyle(node).color, bg)).withContext(node.textContent!).toBeGreaterThan(4.5);
      }
      expect(channels(getComputedStyle(eyebrow()).color)).toEqual([84, 99, 76]);
      expect(channels(getComputedStyle(lead()).color)).toEqual([84, 99, 76]);
      for (const a of ctas()) {
        const s = getComputedStyle(a);
        const fill = s.backgroundColor === 'rgba(0, 0, 0, 0)' ? bg : s.backgroundColor;
        expect(contrast(s.color, fill)).withContext(a.textContent!).toBeGreaterThan(4.5);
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
      expect(heading().textContent!.trim()).toBe('En el taller');
      expect(eyebrow().textContent!.trim()).toBe('El taller');
      expect(ctas().map((a) => a.textContent!.trim())).toEqual([
        'Escríbenos',
        'Ver las piezas disponibles',
      ]);

      const transloco = TestBed.inject(TranslocoService);
      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(heading().textContent!.trim()).toBe('In the workshop');
      expect(eyebrow().textContent!.trim()).toBe('The workshop');
      expect(ctas().map((a) => a.textContent!.trim())).toEqual([
        'Write to us',
        'See the available pieces',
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
          // La cuenta «01 / 04» son cifras: es igual en los dos idiomas.
          if (/\p{L}/u.test(t)) out.push(t);
        }
        return out;
      };
      const spanish = new Set(visible());
      expect(spanish.size).toBe(9);

      transloco.setActiveLang('en');
      await fixture.whenStable();
      for (const t of visible()) expect(spanish.has(t)).withContext(t).toBeFalse();

      transloco.setActiveLang('es');
      await fixture.whenStable();
    });
  });
});
