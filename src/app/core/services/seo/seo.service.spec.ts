import { Component, DOCUMENT, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { SeoService } from './seo.service';
import { environment } from '../../../../environments/environment';
import { TRANSLOCO_CONST_CONFIG } from '../../../shared/consts/translations/transloco.const';
import es from '../../../../../public/i18n/es.json';
import en from '../../../../../public/i18n/en.json';

@Component({ template: '' })
class Page {}

describe('SeoService', () => {
  let router: Router;
  let document: Document;

  const canonical = () =>
    document.head.querySelector('link[rel="canonical"]')?.getAttribute('href');

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: 'contacto', component: Page, data: { seo: 'contact' } },
          { path: 'stock', component: Page, data: { seo: 'stock' } },
          { path: 'joyeria', component: Page, data: { seo: 'jewelry' } },
          { path: 'carrito', component: Page, data: { seo: 'cart', noindex: true } },
          { path: 'cuidados', component: Page, data: { seo: 'care' } },
          { path: 'sin-seo', component: Page },
          {
            path: 'no-existe',
            component: Page,
            data: { seo: 'notFound', noindex: true, canonical: false },
          },
        ]),
      ],
    });
    router = TestBed.inject(Router);
    document = TestBed.inject(DOCUMENT);
    TestBed.inject(TranslocoService).setActiveLang('es');
    TestBed.inject(SeoService).init();
  });

  afterEach(() => {
    document.head.querySelector('link[rel="canonical"]')?.remove();
    TestBed.inject(Meta).removeTag('name="robots"');
  });

  const tag = (selector: string) => TestBed.inject(Meta).getTag(selector)?.content;

  it('should set title, description and canonical for the current route', async () => {
    await router.navigateByUrl('/contacto?utm=x');

    expect(TestBed.inject(Title).getTitle()).toBe(es.seo.contact.title);
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(
      es.seo.contact.description,
    );
    expect(canonical()).toBe(`${environment.appUrl}/contacto`);
  });

  it('should keep a single canonical link and update it on navigation', async () => {
    await router.navigateByUrl('/contacto');
    await router.navigateByUrl('/stock');

    expect(document.head.querySelectorAll('link[rel="canonical"]').length).toBe(1);
    expect(canonical()).toBe(`${environment.appUrl}/stock`);
  });

  it('should translate the metadata and document language when the language changes', async () => {
    await router.navigateByUrl('/stock');

    TestBed.inject(TranslocoService).setActiveLang('en');

    expect(TestBed.inject(Title).getTitle()).toBe(en.seo.stock.title);
    expect(document.documentElement.lang).toBe('en');
  });

  // stock-page, scenario «Language follows the visitor»: title and description
  it('should switch the /stock title and description when the language changes', async () => {
    await router.navigateByUrl('/stock');
    expect(TestBed.inject(Title).getTitle()).toBe(es.seo.stock.title);
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(
      es.seo.stock.description,
    );

    TestBed.inject(TranslocoService).setActiveLang('en');

    expect(TestBed.inject(Title).getTitle()).toBe(en.seo.stock.title);
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(
      en.seo.stock.description,
    );
  });

  // jewelry-page, scenario «Document title and description follow the language»
  it('should switch the /joyeria title and description when the language changes', async () => {
    await router.navigateByUrl('/joyeria');
    expect(TestBed.inject(Title).getTitle()).toBe(es.seo.jewelry.title);
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(
      es.seo.jewelry.description,
    );
    expect(canonical()).toBe(`${environment.appUrl}/joyeria`);

    TestBed.inject(TranslocoService).setActiveLang('en');

    expect(TestBed.inject(Title).getTitle()).toBe(en.seo.jewelry.title);
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(
      en.seo.jewelry.description,
    );
    expect(en.seo.jewelry.title).not.toBe(es.seo.jewelry.title);
  });

  it('should leave the metadata untouched on a route without SEO data', async () => {
    await router.navigateByUrl('/contacto');
    await router.navigateByUrl('/sin-seo');

    expect(canonical()).toBe(`${environment.appUrl}/contacto`);
  });

  it('should fall back to the Spanish locale for a language without one', async () => {
    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'getActiveLang').and.returnValue('fr');

    await router.navigateByUrl('/stock');

    expect(TestBed.inject(Meta).getTag('property="og:locale"')?.content).toBe('es_ES');
  });

  it('should title /cuidados after its section in both languages', async () => {
    await router.navigateByUrl('/cuidados');
    expect(TestBed.inject(Title).getTitle()).toBe('Cuidados y tiempos de joyas de resina | Sublime Craft Art');

    TestBed.inject(TranslocoService).setActiveLang('en');
    expect(TestBed.inject(Title).getTitle()).toBe('Care & times for resin jewellery | Sublime Craft Art');
  });

  it('should mirror the Open Graph tags in the Twitter ones and follow the language', async () => {
    await router.navigateByUrl('/stock');

    expect(tag('name="twitter:title"')).toBe(tag('property="og:title"'));
    expect(tag('name="twitter:description"')).toBe(tag('property="og:description"'));
    expect(tag('name="twitter:image"')).toBe(tag('property="og:image"'));
    expect(tag('property="og:image:alt"')).toBe(es.seo.imageAlt);

    TestBed.inject(TranslocoService).setActiveLang('en');

    expect(tag('name="twitter:title"')).toBe(en.seo.stock.title);
    expect(tag('name="twitter:description"')).toBe(en.seo.stock.description);
    expect(tag('property="og:image:alt"')).toBe(en.seo.imageAlt);
    expect(en.seo.imageAlt).not.toBe(es.seo.imageAlt);
  });

  it('should add noindex on a noindex route and drop it on the next navigation', async () => {
    await router.navigateByUrl('/carrito');
    expect(tag('name="robots"')).toBe('noindex');

    await router.navigateByUrl('/stock');
    expect(TestBed.inject(Meta).getTag('name="robots"')).toBeNull();
  });

  it('should drop the canonical on a route that does not have one', async () => {
    await router.navigateByUrl('/stock');
    await router.navigateByUrl('/no-existe');

    expect(canonical()).toBeUndefined();
    expect(tag('name="robots"')).toBe('noindex');
  });

  it('should never duplicate the robots tag', async () => {
    await router.navigateByUrl('/carrito');
    TestBed.inject(TranslocoService).setActiveLang('en');
    await router.navigateByUrl('/stock');
    await router.navigateByUrl('/carrito');

    expect(document.head.querySelectorAll('meta[name="robots"]').length).toBe(1);
  });
});
