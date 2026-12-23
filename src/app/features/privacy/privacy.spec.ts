import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import en from '../../../../public/i18n/en.json';
import es from '../../../../public/i18n/es.json';
import { routes } from '../../app.routes';
import { CART_STORAGE_KEY } from '../../shared/consts/cart/cart.const';
import { LANG_STORAGE_KEY } from '../../shared/consts/translations/language.const';
import { THEME_STORAGE_KEY } from '../../shared/consts/theme/theme.const';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import { LEGAL_DATA, LEGAL_DATA_PENDING, type LegalData } from '../legal/consts/legal.const';
import { SELLER_DATA, SELLER_DATA_PENDING } from '../returns/consts/seller.const';
import { PRIVACY_STORAGE_KEYS, PRIVACY_THIRD_PARTIES } from './consts/privacy.const';
import { Privacy } from './privacy';

describe('Privacy', () => {
  function mount(lang: 'es' | 'en' = 'es', legal: LegalData = LEGAL_DATA_PENDING) {
    TestBed.configureTestingModule({
      imports: [Privacy, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        { provide: SELLER_DATA, useValue: SELLER_DATA_PENDING },
        { provide: LEGAL_DATA, useValue: legal },
      ],
    });
    TestBed.inject(TranslocoService).setActiveLang(lang);
    const fixture = TestBed.createComponent(Privacy);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should switch to English live, after mounting in Spanish', () => {
    TestBed.configureTestingModule({
      imports: [Privacy, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        { provide: SELLER_DATA, useValue: SELLER_DATA_PENDING },
      ],
    });
    const transloco = TestBed.inject(TranslocoService);
    transloco.setActiveLang('es');
    const fixture = TestBed.createComponent(Privacy);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent?.trim()).not.toBe('Privacy policy');

    transloco.setActiveLang('en');
    fixture.detectChanges();
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Privacy policy');
    expect(el.querySelector('[data-section="rights"] h2')?.textContent?.trim()).toBe(
      en.privacy.rights.title,
    );
  });

  it('should put the rights email in a description list', () => {
    const el = mount();
    const dt = el.querySelector('[data-section="controller"] dl > dt');
    expect(dt?.textContent?.trim()).toBe(es.privacy.controller.rightsEmail);
    expect(el.querySelector('[data-section="controller"] dl > dd [data-pending]')).not.toBeNull();
  });

  it('should show the pending markers by default: seller (3), rights email and retention', () => {
    const el = mount();
    expect(el.querySelectorAll('[data-pending]').length).toBe(3 + 1 + 1 + 1);
    expect(el.querySelector('[data-section="retention"] [data-pending]')).not.toBeNull();
    expect(el.querySelector('[data-section="controller"] a[href^="mailto:"]')).toBeNull();
  });

  it('should show the rights email and the retention when LEGAL_DATA is overridden', () => {
    const el = mount('es', {
      rightsEmail: 'derechos@example.test',
      conversationRetention: { amount: 6, unit: 'months' },
    });
    expect(el.querySelectorAll('[data-pending]').length).toBe(3);
    const mails = el.querySelectorAll<HTMLAnchorElement>('a[href="mailto:derechos@example.test"]');
    expect(mails.length).toBe(2);
    expect(el.querySelector('[data-section="retention"]')?.textContent).toContain('6 meses');
  });

  it('should format the retention in years in English', () => {
    const el = mount('en', {
      rightsEmail: null,
      conversationRetention: { amount: 2, unit: 'years' },
    });
    expect(el.querySelector('[data-section="retention"]')?.textContent).toContain('2 years');
  });

  it('should have a single h1 and one h2 per section, without skipping levels', () => {
    const el = mount();
    expect(el.querySelectorAll('h1').length).toBe(1);
    const sections = el.querySelectorAll('section[data-section]');
    expect(sections.length).toBe(7);
    for (const section of Array.from(sections)) {
      expect(section.querySelectorAll('h2').length).toBe(1);
    }
    expect(el.querySelectorAll('h3').length).toBe(0);
  });

  it('should name both storage keys and the five third parties', () => {
    const text = mount().textContent ?? '';
    expect(text).toContain('sublime.lang');
    expect(text).toContain('sublime.cart.v1');
    for (const name of ['Vercel', 'Supabase', 'Google Fonts', 'WhatsApp', 'Instagram']) {
      expect(text).toContain(name);
    }
    expect(PRIVACY_THIRD_PARTIES.length).toBe(5);
  });

  it('should render in English without untranslated keys', () => {
    const el = mount('en');
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Privacy policy');
    expect(el.textContent).not.toContain('privacy.');
    expect(el.textContent).not.toContain('legal.');
    expect(el.textContent).not.toContain('Quién');
  });

  it('should name every datum the customise form asks for, in es and en', () => {
    const line = (el: HTMLElement) =>
      Array.from(el.querySelectorAll('li'))
        .map((li) => li.textContent?.trim() ?? '')
        .find((text) => /^(Personaliza|Customise):/.test(text));

    expect(line(mount('es'))).toBe(
      'Personaliza: categoría, pieza, fornitura, color, nombre, teléfono e idea.',
    );
    TestBed.resetTestingModule();
    expect(line(mount('en'))).toBe(
      'Customise: category, piece, findings, colour, name, phone and idea.',
    );
  });

  it('should list exactly the storage keys the code really uses', () => {
    expect(PRIVACY_STORAGE_KEYS).toEqual([LANG_STORAGE_KEY, CART_STORAGE_KEY, THEME_STORAGE_KEY]);
    expect(PRIVACY_STORAGE_KEYS).toEqual(['sublime.lang', 'sublime.cart.v1', 'sublime.theme']);
  });

  it('should not state anything the code does not prove, in es and en', () => {
    const forbidden = [
      'sin cookies',
      'cookie-free',
      'no cookies',
      'anónim',
      'anonymi',
      'región',
      'region of',
      'servidores en',
      'servers in',
      'orders',
      'custom_orders',
      'Stripe',
      'Resend',
      '24 h',
    ].map((word) => word.toLowerCase());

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
        ...texts((file as Record<string, unknown>)['privacy']),
        ...texts((file as { seo: Record<string, unknown> }).seo['privacy']),
      ];
      expect(all.length).toBeGreaterThan(30);
      for (const text of all) {
        for (const word of forbidden) {
          expect(text.toLowerCase().includes(word))
            .withContext(`${lang}: "${word}" in "${text}"`)
            .toBeFalse();
        }
      }
    }
  });

  it('should be routed with its own SEO key and lazy load this component', async () => {
    const route = routes[0].children?.find((r) => r.path === 'politica-de-privacidad');
    expect(route?.data?.['seo']).toBe('privacy');
    expect(await route?.loadComponent?.()).toBe(Privacy);
    for (const dictionary of [es, en]) {
      expect(dictionary.seo.privacy.title).toContain('| Sublime');
      expect(dictionary.seo.privacy.description.length).toBeGreaterThan(40);
    }
  });
});
