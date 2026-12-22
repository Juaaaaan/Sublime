import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Route, Router, Routes } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { routes as appRoutes } from '../../../../app.routes';
import { INSTAGRAM_SUBLIME, LINKS_FOOTER, LINKS_LEGAL } from '../../../consts/nav/footer.const';
import { TRANSLOCO_CONST_CONFIG } from '../../../consts/translations/transloco.const';
import { FooterComponent } from './footer';

/** Todas las URL absolutas declaradas en `app.routes.ts`, sin el comodin. */
function declaredUrls(children: Routes, parent = ''): string[] {
  return children.flatMap((route: Route) => {
    if (route.path === '**') {
      return [];
    }

    const url = `${parent}/${route.path ?? ''}`.replace(/\/+$/, '') || '/';
    return [url, ...declaredUrls(route.children ?? [], url === '/' ? '' : url)];
  });
}

describe('FooterComponent', () => {
  let component: FooterComponent;
  let fixture: ComponentFixture<FooterComponent>;
  let transloco: TranslocoService;

  const el = (): HTMLElement => fixture.nativeElement;
  const anchors = (): HTMLAnchorElement[] =>
    Array.from(el().querySelectorAll<HTMLAnchorElement>('a'));
  const hrefs = (): string[] => anchors().map((a) => a.getAttribute('href') ?? '');
  const routeHrefs = (): string[] => hrefs().filter((href) => href.startsWith('/'));
  const labels = (): string[] => anchors().map((a) => a.textContent!.trim());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterComponent, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();

    transloco = TestBed.inject(TranslocoService);
    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should declare OnPush change detection', () => {
    expect((FooterComponent as unknown as { ɵcmp: { onPush: boolean } }).ɵcmp.onPush).toBeTrue();
  });

  describe('structure of the node 3:285', () => {
    it('should render the brand name, which is not translated', () => {
      expect(el().textContent).toContain('SUBLIME CRAFT ART');
    });

    it('should render the three column blocks with their translated titles', () => {
      const text = el().textContent!;
      expect(text).toContain('Colecciones & Servicios');
      expect(text).toContain('Conexión');
      expect(text).toContain('Estudio & Taller · Piezas únicas');
    });

    it('should name each column navigation with its own heading', () => {
      const navs = Array.from(el().querySelectorAll<HTMLElement>('nav[aria-labelledby]'));
      expect(navs.length).toBe(2);
      // La tercera navegacion es la fila legal, que se nombra con `aria-label`.
      expect(el().querySelectorAll('nav').length).toBe(3);

      for (const nav of navs) {
        const headingId = nav.getAttribute('aria-labelledby');
        expect(headingId).toBeTruthy();
        expect(el().querySelector(`h2#${headingId}`)).toBeTruthy();
      }
    });

    it('should render the brand manifesto from the translations', () => {
      // Texto real del nodo 3:292.
      expect(el().textContent).toContain('Celebración del arte botánico');
    });
  });

  describe('links only offer pages that exist', () => {
    it('should resolve every route link to a URL declared in app.routes.ts', () => {
      const declared = declaredUrls(appRoutes);
      expect(routeHrefs().length).toBeGreaterThan(0);

      for (const href of routeHrefs()) {
        expect(declared).toContain(href);
      }
    });

    it('should render every link of the constant plus the contact one', () => {
      for (const link of LINKS_FOOTER) {
        expect(routeHrefs()).toContain(link.route);
      }
      expect(routeHrefs()).toContain(component.contact.route);
    });

    it('should link /talleres, which the navbar does not carry', () => {
      expect(routeHrefs()).toContain('/talleres');
    });

    it('should link /personaliza with its label translated in both languages', async () => {
      const link = () => anchors().find((a) => a.getAttribute('href') === '/personaliza');

      expect(link()?.textContent?.trim()).toBe('Personaliza');

      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(link()?.textContent?.trim()).toBe('Customise');
    });

    it('should link /tote-bags with its label in both languages', async () => {
      const link = () => anchors().find((a) => a.getAttribute('href') === '/tote-bags');

      expect(link()?.textContent?.trim()).toBe('Tote bags');

      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(link()?.textContent?.trim()).toBe('Tote bags');
    });

    it('should link /talleres with its label translated in both languages', async () => {
      const link = () => anchors().find((a) => a.getAttribute('href') === '/talleres');

      expect(link()?.textContent?.trim()).toBe('Talleres');

      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(link()?.textContent?.trim()).toBe('Workshops');
    });

    it('should link /joyeria, which has a page, from the footer', () => {
      expect(routeHrefs()).toContain('/joyeria');
    });

    it('should link the shipping and returns policy in both languages', async () => {
      const link = () => anchors().find((a) => a.getAttribute('href') === '/envios-y-devoluciones');

      expect(link()?.textContent?.trim()).toBe('Envíos y devoluciones');

      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(link()?.textContent?.trim()).toBe('Shipping and returns');
    });

    it('should not link to sections without a page', () => {
      expect(routeHrefs()).not.toContain('/privacidad');
      expect(routeHrefs()).not.toContain('/terminos');
    });

    it('should not show the legal pages as inert text either', () => {
      const text = el().textContent!;
      expect(text).not.toContain('Política de Privacidad');
      expect(text).not.toContain('Términos de Servicio');
    });
  });

  describe('bottom row', () => {
    it('should expose the current year', () => {
      expect(component.year).toBe(new Date().getFullYear());
    });

    it('should render the copyright with the current year and the rights notice', () => {
      const text = el().textContent!;
      expect(text).toContain(`© ${new Date().getFullYear()} Sublime Craft Art.`);
      expect(text).toContain('Todos los derechos reservados.');
    });
  });

  describe('Instagram link', () => {
    it('should declare the confirmed studio account', () => {
      expect(INSTAGRAM_SUBLIME.handle).toBe('@sublime.craftart');
      expect(INSTAGRAM_SUBLIME.url).toBe('https://www.instagram.com/sublime.craftart/');
    });

    it('should point to the studio account in a new tab, without leaking the referrer', () => {
      const link = el().querySelector<HTMLAnchorElement>(`a[href="${INSTAGRAM_SUBLIME.url}"]`);

      expect(link).toBeTruthy();
      expect(link!.getAttribute('target')).toBe('_blank');
      expect(link!.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link!.textContent!.trim()).toBe(INSTAGRAM_SUBLIME.handle);
    });

    it('should carry an accessible label that contains the visible handle', () => {
      const link = el().querySelector<HTMLAnchorElement>(`a[href="${INSTAGRAM_SUBLIME.url}"]`)!;
      const label = link.getAttribute('aria-label')!;

      expect(label).toContain(INSTAGRAM_SUBLIME.handle);
      expect(label).toContain('pestaña nueva');
    });
  });

  describe('no hardcoded copy', () => {
    it('should render the link labels in the active language, Spanish by default', () => {
      expect(transloco.getActiveLang()).toBe('es');
      expect(labels()).toContain('Colecciones');
      expect(labels()).toContain('Cuidados y tiempos');
      expect(labels()).toContain('Contacto de Estudio');
    });

    it('should follow the language when it changes', async () => {
      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(labels()).toContain('Care & times');
      expect(labels()).toContain('Studio Contact');

      // Todo el pie esta traducido, incluidos el manifiesto y los titulos de columna, que
      // durante un tiempo llevaron el texto espanol como provisional.
      const text = el().textContent!;
      expect(text).toContain('All rights reserved.');
      expect(text).toContain('Collections & services');
      expect(text).toContain('A celebration of botanical art');
      expect(text).not.toContain('Celebración del arte botánico');
      expect(text).not.toContain('Todos los derechos reservados.');

      const link = el().querySelector<HTMLAnchorElement>(`a[href="${INSTAGRAM_SUBLIME.url}"]`)!;
      expect(link.getAttribute('aria-label')).toContain('opens in a new tab');
    });
  });

  describe('legal row (change legal-pages)', () => {
    const legalAnchors = (): HTMLAnchorElement[] =>
      Array.from(el().querySelectorAll<HTMLAnchorElement>('nav[aria-label] ul a'));

    it('should link the notice, the privacy policy and the terms, in that order', () => {
      expect(LINKS_LEGAL.map((l) => l.route)).toEqual([
        '/aviso-legal',
        '/politica-de-privacidad',
        '/terminos-y-condiciones',
      ]);
      expect(legalAnchors().map((a) => a.getAttribute('href'))).toEqual(
        LINKS_LEGAL.map((l) => l.route),
      );
    });

    it('should label them in Spanish and in English', async () => {
      expect(legalAnchors().map((a) => a.textContent!.trim())).toEqual([
        'Aviso legal',
        'Política de privacidad',
        'Términos y condiciones',
      ]);
      expect(el().querySelector('nav[aria-label="Información legal"]')).not.toBeNull();

      transloco.setActiveLang('en');
      await fixture.whenStable();

      expect(legalAnchors().map((a) => a.textContent!.trim())).toEqual([
        'Legal notice',
        'Privacy policy',
        'Terms and conditions',
      ]);
      expect(el().querySelector('nav[aria-label="Legal information"]')).not.toBeNull();
    });

    it('should point only at pages that exist and keep LINKS_FOOTER without them', () => {
      const urls = declaredUrls(appRoutes);
      for (const link of LINKS_LEGAL) {
        expect(urls).toContain(link.route);
      }
      const footerRoutes = LINKS_FOOTER.map((l) => l.route);
      for (const link of LINKS_LEGAL) {
        expect(footerRoutes).not.toContain(link.route);
      }
    });

    it('should sit in the bottom row with the copyright, apart from the columns', () => {
      const row = legalAnchors()[0].closest('div')!;
      expect(row.textContent).toContain('Todos los derechos reservados.');
      expect(row.className.split(/\s+/)).toContain('border-t');
      expect(row.querySelectorAll('a').length).toBe(LINKS_LEGAL.length);
    });
  });

  describe('tokens of the node 3:285', () => {
    /**
     * El rotulo del pie y el de la cabecera tienen que coincidir: los dos cuelgan de
     * `px-margin-safe` (32px) y los dos llevan el tracking del nodo, -0.6px, que es
     * `tracking-h1`. Con `tracking-h2` (-0.48px) las dos marcas no cuadraban.
     */
    it('should set the wordmark tracking from the node', () => {
      const wordmark = Array.from(el().querySelectorAll<HTMLElement>('span')).find(
        (span) => span.textContent!.trim() === 'SUBLIME CRAFT ART',
      )!;

      expect(wordmark.className.split(/\s+/)).toContain('tracking-h1');
    });

    it('should hang the content from the same side margins as the header', () => {
      const classes = el().querySelector('footer > div')!.className.split(/\s+/);

      expect(classes).toContain('px-sm');
      expect(classes).toContain('md:px-margin-safe');
    });

    it('should give every link a 44px target below xl only', () => {
      const links = Array.from(el().querySelectorAll<HTMLAnchorElement>('a'));

      expect(links.length).toBe(LINKS_FOOTER.length + LINKS_LEGAL.length + 2);
      for (const link of links) {
        const classes = link.className.split(/\s+/);
        expect(classes).withContext(link.textContent!.trim()).toContain('max-xl:min-h-11');
        expect(classes).not.toContain('min-h-11');
      }
    });

    // El punto decorativo mide 8px y es un circulo: `rounded-chip` son 12px, mas que su
    // propio radio, asi que el resultado no era redondo del todo.
    it('should round the decorative dot as a circle', () => {
      const dot = el().querySelector<HTMLElement>('span[aria-hidden="true"].w-2')!;

      expect(dot.className.split(/\s+/)).toContain('rounded-full');
      expect(dot.className.split(/\s+/)).not.toContain('rounded-chip');
    });

    it('should not declare a stylesheet it does not have', () => {
      const def = FooterComponent as unknown as { ɵcmp: { styles: string[] } };

      expect(def.ɵcmp.styles ?? []).toEqual([]);
    });
  });
});

describe('FooterComponent active section', () => {
  let fixture: ComponentFixture<FooterComponent>;
  let router: Router;

  const current = (): string[] =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('a[aria-current]'),
    ).map((a) => a.getAttribute('href') ?? '');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterComponent, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(FooterComponent);
    await fixture.whenStable();
  });

  it('should mark no link as current on a page the footer does not list', async () => {
    await router.navigateByUrl('/');
    await fixture.whenStable();

    expect(current()).toEqual([]);
  });

  it('should mark only the link of the current page with aria-current="page"', async () => {
    await router.navigateByUrl('/stock');
    await fixture.whenStable();

    expect(current()).toEqual(['/stock']);
    expect(
      fixture.nativeElement.querySelector('a[href="/stock"]')!.getAttribute('aria-current'),
    ).toBe('page');
    expect(
      fixture.nativeElement.querySelector('a[href="/cuidados"]')!.hasAttribute('aria-current'),
    ).toBeFalse();
  });

  it('should mark a legal page as current with aria-current="page"', async () => {
    await router.navigateByUrl('/politica-de-privacidad');
    await fixture.whenStable();

    expect(current()).toEqual(['/politica-de-privacidad']);
  });

  it('should underline the current page, not only announce it', async () => {
    await router.navigateByUrl('/stock');
    await fixture.whenStable();

    const link = (href: string): HTMLAnchorElement =>
      fixture.nativeElement.querySelector(`a[href="${href}"]`)!;

    // El subrayado de la cabecera. No se le suma un color: `text-deep-moss` pierde contra el
    // `text-on-surface-variant` base por orden en la hoja de estilos, y el subrayado ya basta.
    expect(link('/stock').classList).toContain('underline');
    expect(link('/cuidados').classList).not.toContain('underline');
  });

  it('should show the current contact link in its own column', async () => {
    await router.navigateByUrl('/contacto');
    await fixture.whenStable();

    const contact: HTMLAnchorElement = fixture.nativeElement.querySelector('a[href="/contacto"]')!;
    expect(contact.classList).toContain('underline');
  });

  it('should mark the contact link in its own column', async () => {
    await router.navigateByUrl('/contacto');
    await fixture.whenStable();

    expect(current()).toEqual(['/contacto']);
  });

  it('should move the mark when the page changes', async () => {
    await router.navigateByUrl('/stock');
    await fixture.whenStable();
    await router.navigateByUrl('/talleres');
    await fixture.whenStable();

    expect(current()).toEqual(['/talleres']);
  });
});
