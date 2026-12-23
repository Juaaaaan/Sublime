import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { CartService } from '../../core/services/cart/cart.service';
import { ProductsService } from '../../core/services/products/products.service';
import { CART_STORAGE_KEY } from '../../shared/consts/cart/cart.const';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import { Category, Product } from '../../shared/models/products/products.model';
import { routes } from '../../app.routes';
import { Jewelry } from './jewelry';

function piece(id: string, slug: string | null, overrides: Partial<Product> = {}): Product {
  return {
    id,
    name: `Pieza ${id}`,
    slug: `pieza-${id}`,
    description: '',
    price: 12,
    is_customizable: false,
    badge: null,
    category: slug ? { name: `Base ${slug}`, slug } : null,
    collection: null,
    images: [{ url: '/test-piece.jpg', is_primary: true, sort_order: 1 }],
    ...overrides,
  };
}

const CATEGORIES: Category[] = [
  { name: 'Pendientes', slug: 'pendientes', sort_order: 10 },
  { name: 'Colgantes', slug: 'colgantes', sort_order: 20 },
  { name: 'Pulseras', slug: 'pulseras', sort_order: 30 },
  { name: 'Ear cuffs', slug: 'earcuff', sort_order: 40 },
  { name: 'Chokers', slug: 'chokers', sort_order: 50 },
  { name: 'Anillos', slug: 'anillos', sort_order: 60 },
  { name: 'Llaveros', slug: 'llaveros', sort_order: 70 },
];

const PIECES: Product[] = [
  piece('a', 'pendientes'),
  piece('b', 'pendientes'),
  piece('c', 'colgantes'),
  piece('d', 'anillos'),
];

describe('Jewelry', () => {
  let fixture: ComponentFixture<Jewelry>;
  const el = () => fixture.nativeElement as HTMLElement;
  const chips = () => Array.from(el().querySelectorAll('app-chip button')) as HTMLButtonElement[];
  const cards = () => el().querySelectorAll('app-jewelry-card');

  async function mount(
    getAllProducts: () => Promise<Product[]>,
    getCategories: () => Promise<Category[]> = () => Promise.resolve(CATEGORIES),
  ): Promise<void> {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [Jewelry, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        {
          provide: ProductsService,
          useValue: {
            getAllProducts,
            getCategories,
            getPrimaryImage: (p: Product) => p.images[0]?.url ?? '',
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Jewelry);
    fixture.detectChanges();
    // `Promise.all` y el rechazo tardan varios microtareas: un macrotarea las vacia todas.
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => registerLocaleData(localeEs));

  // Requirement: Loading, empty and failed states are distinguishable
  it('should show the loading placeholder and not the empty message while loading', async () => {
    await mount(() => new Promise<Product[]>(() => undefined));
    fixture.detectChanges();

    expect(fixture.componentInstance.state()).toBe('loading');
    expect(el().querySelector('[aria-hidden="true"]')).not.toBeNull();
    expect(el().textContent).not.toContain('No hay piezas');
    expect(cards().length).toBe(0);
  });

  it('should announce the wait in a status region that stays in the tree', async () => {
    await mount(() => new Promise<Product[]>(() => undefined));
    const region = el().querySelector('[role="status"]')!;
    expect(region.textContent!.trim()).toBe('Cargando las piezas…');

    fixture.componentInstance.state.set('ready');
    fixture.detectChanges();
    expect(el().querySelector('[role="status"]')).toBe(region);
    expect(region.textContent!.trim()).toBe('');
  });

  it('should render one card per active piece once loaded', async () => {
    await mount(() => Promise.resolve(PIECES));
    expect(cards().length).toBe(4);
    expect(el().querySelector('[role="alert"]')).toBeNull();
    expect(el().querySelector('[role="status"]')!.textContent!.trim()).toBe('');
  });

  it('should show the empty message, not the error, when there are no pieces', async () => {
    await mount(() => Promise.resolve([]));
    fixture.detectChanges();

    expect(el().textContent).toContain('no hay piezas para mostrar');
    expect(el().querySelector('[role="alert"]')).toBeNull();
  });

  it('should show an alert, not the empty message, when reading pieces fails', async () => {
    await mount(() => Promise.reject(new Error('boom')));
    fixture.detectChanges();

    expect(el().querySelector('[role="alert"]')).not.toBeNull();
    expect(el().textContent).not.toContain('no hay piezas para mostrar');
    expect(el().textContent).not.toContain('boom');
    expect(el().querySelector('h1')).not.toBeNull();
    expect(el().querySelector('a[href="/contacto"]')).not.toBeNull();
  });

  it('should show an alert when reading categories fails even if pieces load', async () => {
    await mount(
      () => Promise.resolve(PIECES),
      () => Promise.reject(new Error('boom')),
    );
    fixture.detectChanges();

    expect(fixture.componentInstance.state()).toBe('error');
    expect(el().querySelector('[role="alert"]')).not.toBeNull();
    expect(cards().length).toBe(0);
  });

  // Requirement: The shelf can be filtered by category
  it('should offer All plus the five jewellery categories in order, and no rings or keyrings', async () => {
    await mount(() => Promise.resolve(PIECES));

    expect(chips().map((c) => c.textContent!.trim())).toEqual([
      'Todos',
      'Pendientes',
      'Colgantes',
      'Pulseras',
      'Ear cuffs',
      'Chokers',
    ]);
    expect(el().textContent).not.toMatch(/Anillos|Llaveros/);
  });

  it('should keep wrapped filter rows far enough apart for their 44px targets', async () => {
    await mount(() => Promise.resolve(PIECES));
    const group = chips()[0].closest('[role="group"]')!;

    expect(group.className.split(/\s+/)).toContain('gap-y-5');
    expect(group.className.split(/\s+/)).toContain('xl:gap-y-xs');
  });

  it('should have All active on entry', async () => {
    await mount(() => Promise.resolve(PIECES));
    expect(chips()[0].getAttribute('aria-pressed')).toBe('true');
    expect(chips()[1].getAttribute('aria-pressed')).toBe('false');
  });

  it('should filter by a category and mark its control as active', async () => {
    await mount(() => Promise.resolve(PIECES));
    chips()[1].click();
    fixture.detectChanges();

    expect(cards().length).toBe(2);
    expect(chips()[1].getAttribute('aria-pressed')).toBe('true');
    expect(chips()[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('should return to every piece with All, including those of an unlisted category', async () => {
    await mount(() => Promise.resolve(PIECES));
    chips()[2].click();
    fixture.detectChanges();
    expect(cards().length).toBe(1);

    chips()[0].click();
    fixture.detectChanges();
    expect(cards().length).toBe(4);
  });

  it('should not read data again when the filter changes', async () => {
    const getAll = jasmine.createSpy('getAll').and.resolveTo(PIECES);
    await mount(getAll);
    chips()[1].click();
    chips()[0].click();
    expect(getAll).toHaveBeenCalledTimes(1);
  });

  it('should keep controls operable by keyboard as native buttons', async () => {
    await mount(() => Promise.resolve(PIECES));
    expect(chips().every((c) => c.type === 'button')).toBeTrue();

    // A native button turns Enter/Space into a click, so pressing it is the keyboard path.
    chips()[1].focus();
    chips()[1].click();
    fixture.detectChanges();
    expect(chips()[1].getAttribute('aria-pressed')).toBe('true');
    expect(chips()[0].getAttribute('aria-pressed')).toBe('false');
    expect(cards().length).toBe(2);

    chips()[2].click();
    fixture.detectChanges();
    expect(chips()[2].getAttribute('aria-pressed')).toBe('true');
    expect(chips()[1].getAttribute('aria-pressed')).toBe('false');
    expect(cards().length).toBe(1);
  });

  it('should say a category is empty, not an error, when it has no pieces', async () => {
    await mount(() => Promise.resolve(PIECES));
    chips()[3].click();
    fixture.detectChanges();

    expect(cards().length).toBe(0);
    expect(el().textContent).toContain('No hay piezas en esta categoría');
    expect(el().querySelector('[role="alert"]')).toBeNull();
  });

  // Requirement: The jewellery page exists and is reachable
  it('should declare the joyeria route with its own SEO key, and no longer fall to the wildcard', async () => {
    const route = routes[0].children!.find((r) => r.path === 'joyeria')!;
    expect(route).toBeTruthy();
    expect(route.pathMatch).toBe('full');
    expect(route.data).toEqual({ seo: 'jewelry' });
    expect((await (route.loadComponent as () => Promise<unknown>)()) as unknown).toBe(Jewelry);
  });

  it('should have a title and description per language without shipping claims', async () => {
    await mount(() => Promise.resolve([]));
    const transloco = TestBed.inject(TranslocoService);
    for (const lang of ['es', 'en']) {
      const title = transloco.translate('seo.jewelry.title', {}, lang);
      const description = transloco.translate('seo.jewelry.description', {}, lang);
      expect(title).not.toBe('seo.jewelry.title');
      expect(description).not.toBe('seo.jewelry.description');
      expect(description.toLowerCase()).not.toMatch(/env[ií]o|shipping|24 h|inmediata|immediate/);
    }
  });

  it('should have a single h1 and an intro paragraph without shipping claims', async () => {
    await mount(() => Promise.resolve(PIECES));
    expect(el().querySelectorAll('h1').length).toBe(1);
    // h1 -> h2 (shelf) -> h3 (cards): the shelf heading is sr-only and always present.
    const headings = Array.from(el().querySelectorAll('h1, h2, h3')).map((h) => h.tagName);
    expect(headings.slice(0, 2)).toEqual(['H1', 'H2']);
    expect(el().querySelector('h2.sr-only')!.textContent).toContain('Piezas');
    expect(headings.indexOf('H3')).toBeGreaterThan(headings.indexOf('H2'));
    const lead = el().querySelector('h1 + p')!.textContent!.toLowerCase();
    expect(lead.length).toBeGreaterThan(0);
    expect(el().textContent!.toLowerCase()).not.toMatch(
      /entrega inmediata|listo para env|24 horas/,
    );
  });

  it('should switch the texts to English', async () => {
    await mount(() => Promise.resolve(PIECES));
    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(el().querySelector('h1')!.textContent).toContain('Jewellery');
    expect(el().querySelector('h2.sr-only')!.textContent).toContain('Pieces');
    expect(chips()[0].textContent!.trim()).toBe('All');
  });

  // Requirement: The page offers a way to ask for something it does not show
  for (const [name, load] of [
    ['loading', () => new Promise<Product[]>(() => undefined)],
    ['empty', () => Promise.resolve([] as Product[])],
    ['error', () => Promise.reject(new Error('x'))],
    ['ready', () => Promise.resolve(PIECES)],
  ] as const) {
    it(`should show the contact band while ${name}`, async () => {
      await mount(load);
      fixture.detectChanges();
      const band = el().querySelector('section')!;
      expect(band.querySelector('h2')).not.toBeNull();
      expect(el().querySelectorAll('h2').length).toBe(2);
      expect(band.querySelector('a')!.getAttribute('href')).toBe('/contacto');
    });
  }

  it('should give the band image alternative text, dimensions and no heavy shadow', async () => {
    await mount(() => Promise.resolve(PIECES));
    const image = el().querySelector('section img') as HTMLImageElement;
    expect(image.alt.length).toBeGreaterThan(0);
    expect(image.getAttribute('src')).toContain('images/home/rc-relax.png');
    expect(image.getAttribute('width')).toBe('512');
    expect(el().innerHTML).not.toContain('shadow-lg');
  });

  it('should send the band link to /contacto', async () => {
    await mount(() => Promise.resolve(PIECES));
    const router = TestBed.inject(Router);
    const spy = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    (el().querySelector('section a') as HTMLAnchorElement).click();
    expect(spy.calls.mostRecent().args[0].toString()).toBe('/contacto');
  });

  // Requirement: The page is operable on every viewport
  it('should lay the pieces out in a 1 to 4 column grid', async () => {
    await mount(() => Promise.resolve(PIECES));
    const grid = cards()[0].parentElement!;
    expect(grid.className).toContain('grid-cols-1');
    expect(grid.className).toContain('sm:grid-cols-2');
    expect(grid.className).toContain('lg:grid-cols-3');
    expect(grid.className).toContain('xl:grid-cols-4');
    expect(grid.className).toContain('gap-gutter');
  });

  // Hallazgo 3: la primera fila de imagenes es el LCP
  it('should give priority only to the first row of card photos', async () => {
    const five = [...PIECES, piece('e', 'pulseras')];
    await mount(() => Promise.resolve(five));
    const imgs = Array.from(el().querySelectorAll('app-jewelry-card img'));

    expect(imgs.map((i) => i.getAttribute('fetchpriority') === 'high')).toEqual([
      true,
      true,
      true,
      true,
      false,
    ]);
  });

  // Hallazgo 7: resultado del filtro en la region viva
  describe('filter announcements', () => {
    const status = () => el().querySelector('[role="status"]')!.textContent!.trim();

    it('should announce nothing on entry', async () => {
      await mount(() => Promise.resolve(PIECES));
      expect(status()).toBe('');
    });

    it('should announce how many pieces a filter shows', async () => {
      await mount(() => Promise.resolve(PIECES));
      chips()[1].click();
      fixture.detectChanges();
      expect(status()).toBe('Se muestran 2 piezas.');

      chips()[2].click();
      fixture.detectChanges();
      expect(status()).toBe('Se muestra 1 pieza.');
    });

    it('should announce that a category is empty', async () => {
      await mount(() => Promise.resolve(PIECES));
      chips()[3].click();
      fixture.detectChanges();

      expect(status()).toBe('No hay piezas en esta categoría por ahora.');
    });

    it('should announce in English with the same keys', async () => {
      await mount(() => Promise.resolve(PIECES));
      TestBed.inject(TranslocoService).setActiveLang('en');
      chips()[1].click();
      fixture.detectChanges();

      expect(status()).toBe('Showing 2 pieces.');
    });

    it('should count all pieces when returning to All', async () => {
      await mount(() => Promise.resolve(PIECES));
      chips()[1].click();
      chips()[0].click();
      fixture.detectChanges();

      expect(status()).toBe('Se muestran 4 piezas.');
    });
  });

  // Hallazgo 4: etiquetas siguen al idioma
  it('should translate the filters again when the language changes', async () => {
    await mount(() => Promise.resolve(PIECES));
    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();

    expect(chips().map((c) => c.textContent!.trim())).toContain('Earrings');
  });

  // Requirement: A piece can be added to the cart
  describe('add to cart', () => {
    const add = () => {
      cards()[0].querySelector<HTMLButtonElement>('app-button button')!.click();
      fixture.detectChanges();
    };
    const said = () => el().querySelector('[data-testid="cart-feedback"]')!.textContent!.trim();

    beforeEach(() => localStorage.removeItem(CART_STORAGE_KEY));
    afterEach(() => localStorage.removeItem(CART_STORAGE_KEY));

    it('should add a made to order piece and announce it', async () => {
      await mount(() => Promise.resolve(PIECES));

      add();
      add();

      expect(TestBed.inject(CartService).items()).toEqual([
        jasmine.objectContaining({ quantity: 2, max: 10, source: 'catalogue' }),
      ]);
      expect(said()).toBe('«Pieza a» añadida a la cesta. Llevas 2.');
      expect(el().querySelector('app-cart-notice')!.closest('.grid')).toBeNull();
      expect(cards()[0].textContent).not.toContain('añadida');

      el().querySelector<HTMLButtonElement>('[data-testid="dismiss"]')!.click();
      fixture.detectChanges();
      expect(said()).toBe('');
    });

    it('should say the maximum was reached', async () => {
      await mount(() => Promise.resolve(PIECES));

      for (let i = 0; i < 11; i++) add();

      expect(TestBed.inject(CartService).itemCount()).toBe(10);
      expect(said()).toBe('Llevas 10 de «Pieza a», el máximo por pieza desde la web.');
    });
  });
});
