import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import { HealthCare } from './health-care';
import { px, renderAt, waitForProjectStyles } from './testing/measure';
import { HAND_DELIVERY_TOWNS } from '../../shared/consts/shipping/shipping.const';

describe('HealthCare', () => {
  let fixture: ComponentFixture<HealthCare>;

  const el = () => fixture.nativeElement as HTMLElement;
  /** El layout real: `<main class="pt-header">` con la pagina dentro. */
  const inMain = () => `<main class="pt-header">${el().outerHTML}</main>`;
  const levels = () =>
    Array.from(el().querySelectorAll('h1, h2, h3, h4, h5, h6')).map((h) => Number(h.tagName[1]));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthCare, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HealthCare);
    document.body.appendChild(el());
    await fixture.whenStable();
    await waitForProjectStyles();
  });

  afterEach(() => el().remove());

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('headings', () => {
    it('should have a single h1 that names the page', () => {
      const h1 = el().querySelectorAll('h1');

      expect(h1.length).toBe(1);
      expect(h1[0].textContent?.trim()).toBe('Cuidados y tiempos de creación');
    });

    it('should follow the outline of D-11: h1, banda, three lines and the shipping section', () => {
      expect(levels()).toEqual([1, 2, 2, 3, 2, 3, 2, 3, 2, 3, 3, 3]);
    });

    it('should never skip a level', () => {
      const all = levels();
      all.slice(1).forEach((level, index) => expect(level - all[index]).toBeLessThanOrEqual(1));
    });

    it('should give every line and the shipping section a second-level heading', () => {
      const h2 = Array.from(el().querySelectorAll('h2')).map((h) => h.textContent?.trim());

      expect(h2).toEqual([
        'Lo que nos define',
        'Joyería en resina',
        'Alambre y fornituras',
        'Tote bags personalizadas',
        'Tiempos de envío y empaquetado',
      ]);
    });
  });

  describe('a read-only page', () => {
    it('should hold a single control: the link to the returns policy', () => {
      const controls = el().querySelectorAll(
        'button, a, input, select, textarea, [role], [tabindex], dialog',
      );

      expect(controls.length).toBe(1);
      expect(controls[0].getAttribute('href')).toBe('/envios-y-devoluciones');
    });

    it('should promise no file and no full policy', () => {
      expect(el().textContent).not.toMatch(/pdf|políticas completas|full polic/i);
    });
  });

  it('should say the lead times are indicative and when they start counting', () => {
    const note = el().querySelectorAll('section > p')[1];

    expect(note.textContent?.trim()).toBe(
      'Plazos orientativos: empiezan a contar cuando hablamos y confirmas el pago.',
    );
  });

  it('should render three lines and the two shipping cards from data', () => {
    expect(el().querySelectorAll('app-craft-line').length).toBe(3);
    expect(el().querySelectorAll('app-shipping-section h3').length).toBe(3);
  });

  it('should follow the language', async () => {
    TestBed.inject(TranslocoService).setActiveLang('en');
    await fixture.whenStable();

    expect(el().querySelector('h1')?.textContent?.trim()).toBe('Care and making times');
    expect(el().textContent).not.toContain('Cuidados');
  });

  describe('text sweep in both languages', () => {
    /** Palabras que la pagina no puede afirmar (P-4, P-7) ni escribir en primera persona (P-8). */
    const FORBIDDEN: [string, RegExp][] = [
      ['biodegradable packaging (P-7)', /biodegrad/i],
      ['organic cotton (P-7)', /org[aá]nic/i],
      ['hypoallergenic (P-7)', /hipoal[eé]rg|hypoallerg/i],
      ['tracking number (P-7)', /seguimiento|tracking/i],
      ['brass (P-7/P-6)', /lat[oó]n|brass/i],
      ['an unconfirmed place (P-4)', /madrid/i],
      [
        'first person (P-8)',
        /\bmi taller|\bmis piezas|my workshop|my pieces|\belaboro\b|\bte doy\b/i,
      ],
    ];
    /** Marcas de castellano que no pueden quedar en la pagina una vez cambiada a ingles. */
    const SPANISH =
      /[áéíóúñ¿¡]|\b(para|con|los|las|una|del|tus|cada|según|sin|desde|pieza|piezas|envío|tiempo|cuidar)\b/i;

    const visibleText = () => (el().textContent ?? '').replace(/\s+/g, ' ').trim();

    for (const lang of ['es', 'en'] as const) {
      it(`should make no unconfirmed claim in ${lang}`, async () => {
        TestBed.inject(TranslocoService).setActiveLang(lang);
        await fixture.whenStable();

        for (const [name, pattern] of FORBIDDEN) {
          expect(visibleText()).withContext(`${lang}: ${name}`).not.toMatch(pattern);
        }
      });
    }

    it('should leave no Spanish text after switching to English', async () => {
      TestBed.inject(TranslocoService).setActiveLang('en');
      await fixture.whenStable();

      // Los municipios son nombres propios: se escriben igual en ingles.
      const prose = HAND_DELIVERY_TOWNS.reduce((t, town) => t.replace(town, ''), visibleText());
      expect(prose).not.toMatch(SPANISH);
      expect(visibleText().length).toBeGreaterThan(1500);
    });

    it('should detect Spanish when it is there (the check can fail)', () => {
      expect(visibleText()).toMatch(SPANISH);
    });

    it('should carry no literal alt, aria-label or title outside the translation', () => {
      expect(el().querySelectorAll('[alt], [aria-label], [title]').length).toBe(0);
    });
  });

  describe('vertical rhythm at 1280px', () => {
    it('should leave 48px under the fixed header, not a duplicated gap', async () => {
      const { doc, dispose } = await renderAt(inMain(), 1280);

      try {
        const page = doc.querySelector('main > * > div') as HTMLElement;
        const pill = doc.querySelector('app-care-pill') as HTMLElement;
        const h1 = doc.querySelector('h1') as HTMLElement;

        // El `pt-header` del layout (80px) mas los 48px de la pagina.
        expect(pill.getBoundingClientRect().top).toBe(80 + 48);
        expect(page.getBoundingClientRect().top).toBe(80);
        expect(h1.getBoundingClientRect().top - pill.getBoundingClientRect().bottom).toBe(16);
      } finally {
        dispose();
      }
    });

    it('should keep 80px hero to values, 64 values to lines, 64 between lines, 80 to shipping', async () => {
      const { doc, view, dispose } = await renderAt(inMain(), 1280);

      try {
        const gap = (a: Element, b: Element) =>
          b.getBoundingClientRect().top - a.getBoundingClientRect().bottom;
        const hero = doc.querySelector('section') as HTMLElement;
        const values = doc.querySelector('app-care-highlights') as HTMLElement;
        const lines = Array.from(doc.querySelectorAll('app-craft-line'));
        const shipping = doc.querySelector('app-shipping-section') as HTMLElement;

        expect(gap(hero, values)).toBe(80);
        expect(gap(values, lines[0])).toBe(64);
        expect(gap(lines[0], lines[1])).toBe(64);
        expect(gap(lines[1], lines[2])).toBe(64);
        expect(gap(lines[2], shipping)).toBe(80);

        const page = doc.querySelector('main > * > div') as HTMLElement;
        expect(view.getComputedStyle(page).paddingBottom).toBe('96px');
        expect(view.getComputedStyle(page).paddingLeft).toBe('40px');
        expect(page.getBoundingClientRect().width).toBe(1200);
      } finally {
        dispose();
      }
    });

    it('should centre the header in 768px with an h1 of 48px and an intro of 18px', async () => {
      const { doc, view, dispose } = await renderAt(inMain(), 1280);

      try {
        const hero = doc.querySelector('section') as HTMLElement;
        const h1 = doc.querySelector('h1') as HTMLElement;
        const intro = h1.nextElementSibling as HTMLElement;

        expect(hero.getBoundingClientRect().width).toBe(768);
        expect(view.getComputedStyle(h1).fontSize).toBe('48px');
        expect(view.getComputedStyle(h1).fontWeight).toBe('800');
        expect(view.getComputedStyle(h1).marginBottom).toBe('20px');
        expect(view.getComputedStyle(intro).fontSize).toBe('18px');
        expect(view.getComputedStyle(hero).textAlign).toBe('center');
      } finally {
        dispose();
      }
    });
  });

  describe('narrow viewport', () => {
    it('should shrink the h1, tighten the gutters and not overflow at 390px', async () => {
      const { doc, view, dispose } = await renderAt(inMain(), 390);

      try {
        const h1 = doc.querySelector('h1') as HTMLElement;
        const page = doc.querySelector('main > * > div') as HTMLElement;
        const lines = Array.from(doc.querySelectorAll('app-craft-line'));

        expect(view.getComputedStyle(h1).fontSize).toBe('32px');
        expect(view.getComputedStyle(page).paddingLeft).toBe('16px');
        expect(doc.documentElement.scrollWidth).toBeLessThanOrEqual(390);
        expect(
          px(
            String(lines[1].getBoundingClientRect().top - lines[0].getBoundingClientRect().bottom),
          ),
        ).toBe(24);
      } finally {
        dispose();
      }
    });
  });
});
