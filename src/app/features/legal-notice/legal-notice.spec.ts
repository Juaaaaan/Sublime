import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { environment } from '../../../environments/environment';
import { routes } from '../../app.routes';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import { SELLER_DATA, SELLER_DATA_PENDING } from '../returns/consts/seller.const';
import { LegalNotice } from './legal-notice';

describe('LegalNotice', () => {
  function mount(lang: 'es' | 'en' = 'es', data = SELLER_DATA_PENDING) {
    TestBed.configureTestingModule({
      imports: [LegalNotice, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: SELLER_DATA, useValue: data },
      ],
    });
    TestBed.inject(TranslocoService).setActiveLang(lang);
    const fixture = TestBed.createComponent(LegalNotice);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should show the three pending markers by default', () => {
    const el = mount();
    expect(el.querySelectorAll('[data-pending]').length).toBe(3);
  });

  it('should show the seller values when SELLER_DATA is overridden', () => {
    const el = mount('es', {
      ...SELLER_DATA_PENDING,
      legalName: 'Nombre De Prueba',
      taxId: '00000000T',
      address: 'Calle de prueba 1',
    });
    expect(el.querySelectorAll('[data-pending]').length).toBe(0);
    expect(el.textContent).toContain('Nombre De Prueba');
    expect(el.textContent).toContain('00000000T');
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

  it('should publish the email and phone from the environment', () => {
    const el = mount();
    const mail = el.querySelector<HTMLAnchorElement>('a[href^="mailto:"]');
    const tel = el.querySelector<HTMLAnchorElement>('a[href^="tel:"]');
    expect(mail?.getAttribute('href')).toBe(`mailto:${environment.contact.email}`);
    expect(mail?.textContent?.trim()).toBe(environment.contact.email);
    expect(tel?.getAttribute('href')).toBe(`tel:+${environment.contact.whatsappNumber}`);
    expect(tel?.textContent?.trim()).toBe(environment.contact.whatsappDisplay);
  });

  it('should link the privacy policy and the terms, with a 44px target, in es and en', () => {
    for (const [lang, privacy, terms] of [
      ['es', 'Política de privacidad', 'Términos y condiciones'],
      ['en', 'Privacy policy', 'Terms and conditions'],
    ] as const) {
      TestBed.resetTestingModule();
      const el = mount(lang);
      const section = el.querySelector('[data-section="others"]')!;
      const links = Array.from(section.querySelectorAll('a'));
      expect(links.map((a) => a.getAttribute('href'))).toEqual([
        '/politica-de-privacidad',
        '/terminos-y-condiciones',
      ]);
      expect(links.map((a) => a.textContent?.trim())).toEqual([privacy, terms]);
      for (const a of links) expect(a.className).toContain('min-h-11');
    }
  });

  it('should show the domain from the environment', () => {
    const el = mount();
    expect(el.textContent).toContain(new URL(environment.appUrl).host);
    expect(el.textContent).toContain('Sublime Craft Art');
  });

  it('should render in English', () => {
    const el = mount('en');
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Legal notice');
    expect(el.querySelector('[data-pending]')?.textContent?.trim()).toBe('To be completed');
  });

  it('should leave no untranslated key or fixed Spanish text in English', () => {
    const text = mount('en').textContent ?? '';
    expect(text).not.toContain('legalNotice.');
    expect(text).not.toContain('legal.');
    expect(text).not.toContain('Titular');
  });

  it('should be routed with its own SEO key and lazy load this component', async () => {
    const route = routes[0].children?.find((r) => r.path === 'aviso-legal');
    expect(route?.data?.['seo']).toBe('legalNotice');
    expect(await route?.loadComponent?.()).toBe(LegalNotice);
  });
});
