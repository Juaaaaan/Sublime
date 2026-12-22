import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import en from '../../../../public/i18n/en.json';
import es from '../../../../public/i18n/es.json';
import { routes } from '../../app.routes';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import { SELLER_DATA, SELLER_DATA_PENDING } from '../returns/consts/seller.const';
import { Terms } from './terms';

describe('Terms', () => {
  function mount(lang: 'es' | 'en' = 'es', data = SELLER_DATA_PENDING) {
    TestBed.configureTestingModule({
      imports: [Terms, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: SELLER_DATA, useValue: data },
      ],
    });
    TestBed.inject(TranslocoService).setActiveLang(lang);
    const fixture = TestBed.createComponent(Terms);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should show the three pending seller markers by default', () => {
    const el = mount();
    expect(el.querySelectorAll('[data-pending]').length).toBe(3);
    expect(el.querySelector('[data-section="seller"] [data-pending]')).not.toBeNull();
  });

  it('should show the seller values, and no markers, when SELLER_DATA is filled in', () => {
    const el = mount('es', {
      ...SELLER_DATA_PENDING,
      legalName: 'Nombre De Prueba',
      taxId: '00000000T',
      address: 'Calle de prueba 1',
    });
    expect(el.querySelectorAll('[data-pending]').length).toBe(0);
    for (const value of ['Nombre De Prueba', '00000000T', 'Calle de prueba 1']) {
      expect(el.textContent).toContain(value);
    }
  });

  it('should have a single h1 and one h2 per section, without skipping levels', () => {
    const el = mount();
    expect(el.querySelectorAll('h1').length).toBe(1);
    const sections = el.querySelectorAll('section[data-section]');
    expect(sections.length).toBe(9);
    for (const section of Array.from(sections)) {
      expect(section.querySelectorAll('h2').length).toBe(1);
    }
    expect(el.querySelectorAll('h3').length).toBe(0);
  });

  it('should link to returns, care, legal notice and privacy', () => {
    const el = mount();
    const hrefs = Array.from(el.querySelectorAll('a[href]')).map((a) => a.getAttribute('href'));
    for (const href of [
      '/envios-y-devoluciones',
      '/cuidados',
      '/aviso-legal',
      '/politica-de-privacidad',
    ]) {
      expect(hrefs).toContain(href);
    }
    for (const section of ['delivery', 'custom', 'withdrawal']) {
      expect(
        el.querySelector(`[data-section="${section}"] a[href="/envios-y-devoluciones"]`),
      ).not.toBeNull();
    }
  });

  it('should state the conditions of the promotions, in Spanish', () => {
    const text = mount().querySelector('[data-section="promotions"]')!.textContent!;
    for (const condition of [
      'BIENVENIDA: 10 %',
      'primera compra',
      'al confirmar el pedido',
      'CUMPLESUBLIME: 7 %',
      'solo el 27 de enero',
      'no se acumulan',
      'no al envío',
      'viernes llevan un marcapáginas de regalo',
    ]) {
      expect(text).toContain(condition);
    }
  });

  it('should state the conditions of the promotions, in English', () => {
    const text = mount('en').querySelector('[data-section="promotions"]')!.textContent!;
    for (const condition of [
      'BIENVENIDA: 10%',
      'first purchase',
      'CUMPLESUBLIME: 7%',
      'only on 27 January',
      'cannot be combined',
      'not to shipping',
      'on a Friday include a free bookmark',
    ]) {
      expect(text).toContain(condition);
    }
  });

  it('should say nothing is paid on the web, in Spanish', () => {
    const el = mount();
    const order = el.querySelector('[data-section="order"]')?.textContent;
    expect(order).toContain('no se paga nada');
    expect(order).toContain('no queda formalizado hasta que hablamos personalmente');
    const payment = el.querySelector('[data-section="payment"]')?.textContent;
    for (const method of ['Bizum', 'Revolut', 'transferencia']) expect(payment).toContain(method);
  });

  it('should say nothing is paid on the web, in English', () => {
    const order = mount('en').querySelector('[data-section="order"]')?.textContent;
    expect(order).toContain('Nothing is paid');
    expect(order).toContain('not formalised until we have spoken in person');
  });

  it('should render in English without untranslated keys', () => {
    const el = mount('en');
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Terms and conditions');
    expect(el.textContent).not.toContain('terms.');
    expect(el.textContent).not.toContain('legal.');
    expect(el.textContent).not.toContain('pedido');
  });

  it('should not promise deadlines, prices, jurisdiction or unproven services, in es and en', () => {
    // Las palabras cortas llevan limite de palabra: «iva» esta dentro de «privacidad».
    const forbidden: RegExp[] = [
      /24 h/i,
      /24 horas/i,
      /24 hours/i,
      /inmediata/i,
      /immediate/i,
      /\biva\b/i,
      /\bvat\b/i,
      /jurisdicc/i,
      /tribunal/i,
      /\bcourt/i,
      /ley aplicable/i,
      /governing law/i,
      /\bstock\b/i,
      /en existencias/i,
      /menores/i,
      /minors/i,
      /stripe/i,
      /resend/i,
    ];

    const texts = (node: unknown): string[] =>
      typeof node === 'string'
        ? [node]
        : node && typeof node === 'object'
          ? Object.values(node).flatMap(texts)
          : [];

    for (const [lang, file] of [
      ['es', es],
      ['en', en],
    ] as const) {
      const all = [
        ...texts((file as Record<string, unknown>)['terms']),
        ...texts((file as { seo: Record<string, unknown> }).seo['terms']),
      ];
      expect(all.length).toBeGreaterThan(25);
      for (const text of all) {
        for (const pattern of forbidden) {
          expect(pattern.test(text)).withContext(`${lang}: ${pattern} in "${text}"`).toBeFalse();
        }
      }
    }
  });

  it('should be routed with its own SEO key and lazy load this component', async () => {
    const route = routes[0].children?.find((r) => r.path === 'terminos-y-condiciones');
    expect(route?.data?.['seo']).toBe('terms');
    expect(await route?.loadComponent?.()).toBe(Terms);
    for (const dictionary of [es, en]) {
      expect(dictionary.seo.terms.title).toContain('| Sublime');
      expect(dictionary.seo.terms.description.length).toBeGreaterThan(40);
    }
  });
});
