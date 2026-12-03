import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Route, Router, Routes } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { routes as appRoutes } from '../../../../app.routes';
import { CartService } from '../../../../core/services/cart/cart.service';
import { CART_STORAGE_KEY } from '../../../consts/cart/cart.const';
import { LINKS_NAVBAR } from '../../../consts/nav/navbar.const';
import { LANG_STORAGE_KEY } from '../../../consts/translations/language.const';
import { TRANSLOCO_CONST_CONFIG } from '../../../consts/translations/transloco.const';
import { Product } from '../../../models/products/products.model';
import { NavbarComponent } from './navbar';

@Component({ template: '' })
class StubComponent {}

const mockProduct: Product = {
  id: 'p1',
  name: 'Ethereal Ring',
  slug: 'ethereal-ring',
  description: 'A resin ring',
  price: 25,
  is_customizable: false,
  badge: null,
  category: null,
  collection: null,
  images: [],
};

/** Rutas de prueba con las mismas URL que la constante, mas una subpagina cualquiera. */
const testRoutes: Routes = [
  ...LINKS_NAVBAR.map((link) => ({
    path: link.route.replace(/^\//, ''),
    component: StubComponent,
  })),
  { path: '**', component: StubComponent },
];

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

describe('NavbarComponent', () => {
  // Lo encontro la primera pasada con navegador: la cabecera era un `<nav>` suelto, asi
  // que la pagina no tenia landmark de banner y no se podia saltar a ella con un lector.
  describe('landmarks', () => {
    it('should expose the header as a banner landmark', () => {
      expect(fixture.nativeElement.querySelector('header')).toBeTruthy();
    });

    it('should wrap only the links in a labelled navigation landmark', () => {
      const nav: HTMLElement | null = fixture.nativeElement.querySelector('header nav');

      expect(nav).toBeTruthy();
      expect(nav!.getAttribute('aria-label')).toBeTruthy();
      // El logo, el selector de idioma y el carrito no son navegacion.
      expect(nav!.querySelector('app-language-switcher')).toBeNull();
    });
  });
  let component: NavbarComponent;
  let fixture: ComponentFixture<NavbarComponent>;
  let cart: CartService;
  let transloco: TranslocoService;
  let router: Router;

  const el = (): HTMLElement => fixture.nativeElement;
  const anchors = (): HTMLAnchorElement[] =>
    Array.from(el().querySelectorAll<HTMLAnchorElement>('nav a'));
  const navLinks = (): HTMLAnchorElement[] =>
    anchors().filter((a) => a.querySelector('span') === null);
  const hamburger = (): HTMLButtonElement =>
    el().querySelector<HTMLButtonElement>('button.md\\:hidden')!;
  const cartButton = (): HTMLButtonElement =>
    Array.from(el().querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.querySelector('svg path[d^="M16 11"]'),
    )!;

  const settle = async (): Promise<void> => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    localStorage.removeItem(LANG_STORAGE_KEY);
    localStorage.removeItem(CART_STORAGE_KEY);

    await TestBed.configureTestingModule({
      imports: [NavbarComponent, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter(testRoutes)],
    }).compileComponents();

    cart = TestBed.inject(CartService);
    transloco = TestBed.inject(TranslocoService);
    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.removeItem(LANG_STORAGE_KEY);
    localStorage.removeItem(CART_STORAGE_KEY);
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose LINKS_NAVBAR as links', () => {
    expect(component.links).toEqual(LINKS_NAVBAR);
  });

  // Requirement: Navigation only offers pages that exist
  // Scenario: Every navigation link resolves
  it('should only link to routes declared in app.routes.ts', () => {
    const urls = declaredUrls(appRoutes);

    LINKS_NAVBAR.forEach((link) => expect(urls).toContain(link.route));
  });

  // Requirement: Navigation only offers pages that exist
  // Scenario: Every navigation link resolves
  it('should resolve every nav link to a real page component', async () => {
    const children = appRoutes[0].children ?? [];

    for (const link of LINKS_NAVBAR) {
      const path = link.route.replace(/^\//, '');
      const route = children.find((child) => child.path === path);

      expect(route).withContext(link.route).toBeTruthy();
      expect(await route!.loadComponent!())
        .withContext(link.route)
        .toBeTruthy();
    }
  });

  // Requirement: Navigation only offers pages that exist
  // Scenario: Jewellery lives in the footer, not in the header
  it('should not link /joyeria: it lives only in the footer until change 15', () => {
    const routesInMenu = LINKS_NAVBAR.map((link) => link.route);

    expect(routesInMenu).not.toContain('/joyeria');
    expect(navLinks().some((a) => a.getAttribute('href') === '/joyeria')).toBeFalse();
  });

  it('should not link /talleres: it lives only in the footer until change 15', () => {
    expect(LINKS_NAVBAR.map((link) => link.route)).not.toContain('/talleres');
    expect(navLinks().some((a) => a.getAttribute('href') === '/talleres')).toBeFalse();
  });

  it('should link /personaliza after stock and before contact, translated in both languages', async () => {
    const hrefs = () => navLinks().map((a) => a.getAttribute('href'));
    const labels = () => navLinks().map((a) => a.textContent!.trim());

    expect(hrefs().indexOf('/personaliza')).toBe(hrefs().indexOf('/stock') + 1);
    expect(hrefs().indexOf('/tote-bags')).toBe(hrefs().indexOf('/personaliza') + 1);
    expect(hrefs().indexOf('/contacto')).toBe(hrefs().indexOf('/tote-bags') + 1);
    expect(labels()).toContain('Personaliza');

    transloco.setActiveLang('en');
    await settle();

    expect(labels()).toContain('Customise');
    expect(labels()).not.toContain('Personaliza');
  });

  it('should initialize menuOpen to false', () => {
    expect(component.menuOpen()).toBe(false);
  });

  it('toggleMenu() should open the menu when it is closed', () => {
    component.toggleMenu();
    expect(component.menuOpen()).toBe(true);
  });

  it('toggleMenu() should close the menu when it is open', () => {
    component.toggleMenu();
    component.toggleMenu();
    expect(component.menuOpen()).toBe(false);
  });

  it('closeMenu() should set menuOpen to false', () => {
    component.toggleMenu();
    component.closeMenu();
    expect(component.menuOpen()).toBe(false);
  });

  it('should render a link for each nav item', () => {
    const hrefs = anchors().map((a) => a.getAttribute('href'));

    LINKS_NAVBAR.forEach((link) => expect(hrefs).toContain(link.route));
  });

  it('should keep the small-screen panel out of the DOM while it is collapsed', () => {
    expect(el().querySelector(`#${component.menuPanelId}`)).toBeNull();
    expect(
      el().querySelectorAll<HTMLAnchorElement>(`a[href="${LINKS_NAVBAR[1].route}"]`).length,
    ).toBe(1);
  });

  it('should render the small-screen panel from the same list when it is open', async () => {
    component.toggleMenu();
    await settle();

    const panel = el().querySelector<HTMLElement>(`#${component.menuPanelId}`)!;
    expect(panel).toBeTruthy();

    const panelHrefs = Array.from(panel.querySelectorAll<HTMLAnchorElement>('a')).map((a) =>
      a.getAttribute('href'),
    );
    expect(panelHrefs).toEqual(LINKS_NAVBAR.map((link) => link.route));
  });

  // Requirement: Navigation carries no hardcoded copy
  // Scenario: Labels follow the active language
  it('should render link labels from i18n and follow the active language', async () => {
    const labels = () => navLinks().map((a) => a.textContent!.trim());

    expect(labels()).toContain('Colecciones');

    transloco.setActiveLang('en');
    await settle();

    expect(labels()).toContain('Collections');
    expect(labels()).not.toContain('Colecciones');
  });

  // Requirement: Navigation carries no hardcoded copy
  // Scenario: No literal strings in the markup
  it('should translate the accessible labels of the icon-only buttons', async () => {
    expect(cartButton().getAttribute('aria-label')).toBe('Carrito de compra');
    expect(hamburger().getAttribute('aria-label')).toBe('Abrir menú');

    transloco.setActiveLang('en');
    await settle();

    expect(cartButton().getAttribute('aria-label')).toBe('Shopping cart');
    expect(hamburger().getAttribute('aria-label')).toBe('Open menu');
  });

  it('should mount the language switcher next to the actions', () => {
    expect(el().querySelector('app-language-switcher')).toBeTruthy();
  });

  it('should collapse the small-screen menu when a language is chosen', async () => {
    component.toggleMenu();
    await settle();

    // El segundo control es el idioma no activo: volver a pulsar el activo no emite nada.
    const switcherButtons = Array.from(
      el().querySelectorAll<HTMLButtonElement>('app-language-switcher button'),
    );
    switcherButtons[1].click();
    await settle();

    expect(component.menuOpen()).toBe(false);
  });

  // Requirement: The current section is identifiable
  // Scenario: Active section
  it('should mark the current section with aria-current and a visible underline', async () => {
    await router.navigateByUrl('/stock');
    await settle();

    const stockLink = navLinks().find((a) => a.getAttribute('href') === '/stock')!;
    expect(stockLink.getAttribute('aria-current')).toBe('page');
    expect(stockLink.className).toContain('underline');
  });

  // Requirement: The tote bags page exists and is reachable
  // Scenario: Entering from the navigation
  it('should link /tote-bags, translated, and mark it as the current page there', async () => {
    const link = () => navLinks().find((a) => a.getAttribute('href') === '/tote-bags')!;
    expect(link().textContent!.trim()).toBe('Tote bags');

    await router.navigateByUrl('/tote-bags');
    await settle();

    expect(link().getAttribute('aria-current')).toBe('page');

    transloco.setActiveLang('en');
    await settle();
    expect(link().textContent!.trim()).toBe('Tote bags');
  });

  // Requirement: The current section is identifiable
  // Scenario: Home is only active on home
  it('should not mark home as the current page on a subpage', async () => {
    await router.navigateByUrl('/stock');
    await settle();

    const homeLink = navLinks().find((a) => a.getAttribute('href') === '/')!;
    expect(homeLink.getAttribute('aria-current')).toBeNull();

    await router.navigateByUrl('/');
    await settle();

    expect(
      navLinks()
        .find((a) => a.getAttribute('href') === '/')!
        .getAttribute('aria-current'),
    ).toBe('page');
  });

  // Requirement: The cart shows how much it holds
  // Scenario: Empty cart
  it('should not render a counter when the cart is empty', () => {
    expect(component.cartCount()).toBe(0);
    expect(el().querySelector('app-badge')).toBeNull();
    expect(cartButton().getAttribute('aria-label')).toBe('Carrito de compra');
  });

  // Requirement: The cart shows how much it holds
  // Scenario: Cart with items
  it('should show the number of pieces and announce it with the cart action', async () => {
    cart.addItem(mockProduct);
    await settle();

    expect(el().querySelector('app-badge')!.textContent!.trim()).toBe('1');
    expect(cartButton().getAttribute('aria-label')).toBe('Carrito, 1 pieza');

    cart.addItem(mockProduct);
    await settle();

    expect(el().querySelector('app-badge')!.textContent!.trim()).toBe('2');
    expect(cartButton().getAttribute('aria-label')).toBe('Carrito, 2 piezas');
  });

  // Requirement: The cart shows how much it holds
  // Scenario: Count follows the cart
  it('should follow the cart when a piece is added and removed', async () => {
    cart.addItem(mockProduct);
    await settle();
    expect(el().querySelector('app-badge')!.textContent!.trim()).toBe('1');

    cart.removeItem(mockProduct.id);
    await settle();

    expect(el().querySelector('app-badge')).toBeNull();
    expect(cartButton().getAttribute('aria-label')).toBe('Carrito de compra');
  });

  it('clicking the cart button should emit cartClick', () => {
    let emitted = 0;
    component.cartClick.subscribe(() => (emitted += 1));

    cartButton().click();

    expect(emitted).toBe(1);
  });

  // Requirement: The small-screen menu is operable
  // Scenario: Menu state is exposed
  it('should expose the state of the menu control and the region it controls', async () => {
    expect(hamburger().getAttribute('aria-expanded')).toBe('false');
    expect(hamburger().getAttribute('aria-controls')).toBe(component.menuPanelId);

    component.toggleMenu();
    await settle();

    expect(hamburger().getAttribute('aria-expanded')).toBe('true');
    expect(hamburger().getAttribute('aria-controls')).toBe(component.menuPanelId);
    expect(el().querySelector(`#${component.menuPanelId}`)).toBeTruthy();
  });

  // Requirement: The small-screen menu is operable
  // Scenario: Opening and closing
  it('should open, close and relabel the menu control when activated', async () => {
    expect(hamburger().getAttribute('aria-label')).toBe('Abrir menú');

    hamburger().click();
    await settle();

    expect(component.menuOpen()).toBe(true);
    expect(hamburger().getAttribute('aria-label')).toBe('Cerrar menú');

    hamburger().click();
    await settle();

    expect(component.menuOpen()).toBe(false);
    expect(hamburger().getAttribute('aria-label')).toBe('Abrir menú');
  });

  // Requirement: The small-screen menu is operable
  // Scenario: Navigating closes it
  it('clicking a link in the small-screen menu should collapse it', async () => {
    component.toggleMenu();
    await settle();

    const panel = el().querySelector<HTMLElement>(`#${component.menuPanelId}`)!;
    panel.querySelector<HTMLAnchorElement>('a')!.click();
    await settle();

    expect(component.menuOpen()).toBe(false);
  });

  it('clicking the logo should close the small-screen menu', async () => {
    component.toggleMenu();
    await settle();

    el().querySelector<HTMLAnchorElement>('a[href="/"]')!.click();
    await settle();

    expect(component.menuOpen()).toBe(false);
  });

  /**
   * Hallazgos de la revision de diseno y accesibilidad de la segunda pasada. El pie ya
   * ponia el anillo de foco del sitio en sus tres enlaces; la cabecera no lo llevaba en
   * ninguno de sus cinco controles, asi que el foco se veia con el contorno por defecto
   * del navegador, que no es el del sistema de diseno.
   */
  describe('focus and target size', () => {
    const focusRing = [
      'focus-visible:outline-2',
      'focus-visible:outline-offset-2',
      'focus-visible:outline-primary',
    ];

    it('should give every control in the header the focus ring of the site', async () => {
      component.toggleMenu();
      await settle();

      const panel = el().querySelector<HTMLElement>(`#${component.menuPanelId}`)!;
      const controls: HTMLElement[] = [
        el().querySelector<HTMLAnchorElement>('a[href="/"]')!,
        ...navLinks(),
        cartButton(),
        hamburger(),
        ...Array.from(panel.querySelectorAll<HTMLAnchorElement>('a')),
      ];

      expect(controls.length).toBeGreaterThan(5);

      for (const control of controls) {
        const classes = control.className.split(/\s+/);
        for (const token of focusRing) {
          expect(classes).withContext(`${control.tagName}: ${control.className}`).toContain(token);
        }
      }
    });

    // La regla del proyecto pide 44px de area accionable en movil; los dos botones de solo
    // icono eran un SVG de 24x24 sin padding.
    it('should give the icon-only buttons a 44px target', () => {
      for (const button of [cartButton(), hamburger()]) {
        const classes = button.className.split(/\s+/);
        expect(classes).toContain('min-h-11');
        expect(classes).toContain('min-w-11');
        expect(classes).toContain('inline-flex');
      }
    });
  });

  describe('alignment and tokens', () => {
    const header = (): HTMLElement => el().querySelector('header')!;
    const row = (): HTMLElement => header().querySelector('div')!;

    // La cabecera usaba `px-8 md:px-12` (88px a 1280px) y el pie `px-margin-safe` (72px):
    // los dos rotulos «SUBLIME CRAFT ART» se desplazaban 16px entre si.
    it('should use the same safe margin as the footer', () => {
      const classes = row().className.split(/\s+/);

      expect(classes).toContain('px-margin-safe');
      expect(classes).not.toContain('px-8');
      expect(classes).not.toContain('md:px-12');
    });

    // `backdrop-blur-[12px]` era un valor arbitrario innecesario: `--blur-md` ya es 12px.
    it('should take the blur and the opacity from tokens, not arbitrary values', () => {
      const classes = header().className.split(/\s+/);

      expect(classes).toContain('backdrop-blur-md');
      expect(classes).not.toContain('backdrop-blur-[12px]');
      // Al 80% el subtitulo sobre una foto negra daba 3.80:1; el nodo pide 90%.
      expect(classes).toContain('bg-navbar/90');
    });

    it('should separate the desktop links by the grid gutter', () => {
      expect(el().querySelector('header > div > nav')!.className.split(/\s+/)).toContain(
        'gap-gutter',
      );
    });

    // El nodo pide -0.6px de tracking en el rotulo, que es `tracking-h1`, no `tracking-h2`.
    it('should set the wordmark tracking from the node', () => {
      const wordmark = el().querySelector<HTMLElement>('a[href="/"] span')!;

      expect(wordmark.textContent!.trim()).toBe('SUBLIME CRAFT ART');
      expect(wordmark.className.split(/\s+/)).toContain('tracking-h1');
    });

    /**
     * La barra es translucida y fija: al desplazar deja pasar lo que haya debajo. Con una
     * foto casi negra, `text-secondary` se queda en 3.80:1 y falla el 4.5:1 de SC 1.4.3;
     * `text-on-surface-variant` da 7.07:1 sobre el peor fondo efectivo al 90% (#dfe1d8).
     */
    it('should write the tagline in a colour that survives a dark photo behind the bar', () => {
      const tagline = el().querySelectorAll<HTMLElement>('a[href="/"] span')[1];
      const classes = tagline.className.split(/\s+/);

      expect(classes).toContain('text-on-surface-variant');
      expect(classes).not.toContain('text-secondary');
    });

    // El contador: blanco a 12px, y separado del trazo del icono con un anillo del color
    // de la barra. Con `variant="primary" size="sm"` era #949e8d a 10px sobre el carrito.
    it('should render the cart counter as a legible disc over the icon', async () => {
      cart.addItem(mockProduct);
      await settle();

      const badge = el().querySelector<HTMLElement>('app-badge span')!;
      const badgeClasses = badge.className.split(/\s+/);

      expect(badgeClasses).toContain('text-on-primary');
      expect(badgeClasses).toContain('text-label-sm');
      expect(badgeClasses).not.toContain('text-label-xs');

      const ring = el()
        .querySelector<HTMLElement>('app-badge')!
        .parentElement!.className.split(/\s+/);
      expect(ring).toContain('ring-2');
      expect(ring).toContain('ring-navbar');
    });
  });

  // El panel pequeno era un `<div>`: en movil, donde el `<nav>` de escritorio esta oculto,
  // la pagina se quedaba sin landmark de navegacion.
  it('should expose the small-screen panel as a labelled navigation landmark', async () => {
    component.toggleMenu();
    await settle();

    const panel = el().querySelector<HTMLElement>(`#${component.menuPanelId}`)!;

    expect(panel.tagName).toBe('NAV');
    expect(panel.getAttribute('aria-label')).toBeTruthy();
  });

  it('should not declare a stylesheet it does not have', () => {
    const def = NavbarComponent as unknown as { ɵcmp: { styles: string[] } };

    expect(def.ɵcmp.styles ?? []).toEqual([]);
  });
});
