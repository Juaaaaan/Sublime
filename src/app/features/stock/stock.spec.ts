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
import { StockItem } from '../../shared/models/products/products.model';
import es from '../../../../public/i18n/es.json';
import en from '../../../../public/i18n/en.json';
import { Stock } from './stock';

function unit(id: string): StockItem {
  return {
    id: `unit-${id}`,
    status: 'available',
    product: {
      id,
      name: `Pieza ${id}`,
      slug: `pieza-${id}`,
      description: '',
      price: 12,
      is_customizable: false,
      badge: null,
      category: null,
      collection: null,
      images: [{ url: '/test-piece.jpg', is_primary: true, sort_order: 0 }],
    },
  };
}

const UNITS = ['a', 'b', 'c', 'd', 'e'].map(unit);

describe('Stock', () => {
  let fixture: ComponentFixture<Stock>;
  const el = () => fixture.nativeElement as HTMLElement;
  const cards = () => el().querySelectorAll('app-product-card');

  async function mount(load: () => Promise<StockItem[]>): Promise<void> {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [Stock, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        {
          provide: ProductsService,
          useValue: {
            getAvailableStock: load,
            getPrimaryImage: (p: { images: { url: string }[] }) => p.images[0]?.url ?? '',
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Stock);
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => registerLocaleData(localeEs));
  afterEach(() => TestBed.resetTestingModule());

  it('should ask for the available stock once on init', async () => {
    const load = jasmine.createSpy('load').and.resolveTo(UNITS);
    await mount(load);
    expect(load).toHaveBeenCalledTimes(1);
  });

  // Loading
  it('should show a hidden placeholder and not the empty message while loading', async () => {
    await mount(() => new Promise<StockItem[]>(() => undefined));

    expect(fixture.componentInstance.state()).toBe('loading');
    expect(el().querySelector('[aria-hidden="true"]')).not.toBeNull();
    expect(el().textContent).not.toContain('No hay piezas');
    expect(cards().length).toBe(0);
  });

  it('should announce the wait in a status region that stays in the tree', async () => {
    await mount(() => new Promise<StockItem[]>(() => undefined));
    const region = el().querySelector('[role="status"]')!;
    expect(region.textContent!.trim()).toBe('Cargando las piezas disponibles…');

    fixture.componentInstance.state.set('ready');
    fixture.detectChanges();
    expect(el().querySelector('[role="status"]')).toBe(region);
    expect(region.textContent!.trim()).toBe('');
  });

  // Ready
  it('should render one card per available unit', async () => {
    await mount(() => Promise.resolve(UNITS));
    expect(cards().length).toBe(5);
    expect(el().querySelector('[role="alert"]')).toBeNull();
  });

  // stock-page, scenario «Items keep their database order»
  it('should keep the order received, without reordering or filtering', async () => {
    const received = ['e', 'a', 'd', 'b'].map(unit);
    await mount(() => Promise.resolve(received));

    const names = Array.from(cards()).map((c) => c.querySelector('h3')!.textContent!.trim());
    expect(names).toEqual(['Pieza e', 'Pieza a', 'Pieza d', 'Pieza b']);
  });

  // stock-page, scenario «Failure leaves no stale items»
  it('should drop the earlier items when a later read fails', async () => {
    const load = jasmine.createSpy('load').and.resolveTo(UNITS);
    await mount(load);
    expect(cards().length).toBe(5);

    load.and.rejectWith(new Error('boom'));
    await fixture.componentInstance.ngOnInit();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.state()).toBe('error');
    expect(cards().length).toBe(0);
    expect(el().querySelector('[role="alert"]')).not.toBeNull();
  });

  it('should lay the pieces out in a 1 to 4 column grid', async () => {
    await mount(() => Promise.resolve(UNITS));
    const grid = cards()[0].parentElement!;
    for (const cls of ['grid-cols-1', 'sm:grid-cols-2', 'lg:grid-cols-3', 'xl:grid-cols-4']) {
      expect(grid.className).toContain(cls);
    }
    expect(grid.className).toContain('gap-gutter');
  });

  it('should give priority only to the first row of card photos', async () => {
    await mount(() => Promise.resolve(UNITS));
    const imgs = Array.from(el().querySelectorAll('app-product-card img'));
    expect(imgs.map((i) => i.getAttribute('fetchpriority') === 'high')).toEqual([
      true,
      true,
      true,
      true,
      false,
    ]);
  });

  // Empty
  it('should show the empty message and hint, not the error, when there are no units', async () => {
    await mount(() => Promise.resolve([]));

    expect(el().textContent).toContain('No hay piezas disponibles en este momento.');
    expect(el().textContent).toContain('Vuelve pronto o pide una pieza a tu medida.');
    expect(el().querySelector('[role="alert"]')).toBeNull();
    expect(cards().length).toBe(0);
  });

  // Error
  it('should show an alert, not the empty message, and no broken cards when the read fails', async () => {
    await mount(() => Promise.reject(new Error('boom')));

    expect(fixture.componentInstance.state()).toBe('error');
    expect(el().querySelector('[role="alert"]')!.textContent).toContain(
      'No hemos podido cargar las piezas',
    );
    expect(el().textContent).not.toContain('No hay piezas disponibles');
    expect(el().textContent).not.toContain('boom');
    expect(cards().length).toBe(0);
  });

  // Band
  for (const [name, load] of [
    ['loading', () => new Promise<StockItem[]>(() => undefined)],
    ['empty', () => Promise.resolve([] as StockItem[])],
    ['error', () => Promise.reject(new Error('x'))],
    ['ready', () => Promise.resolve(UNITS)],
  ] as const) {
    it(`should show the final band while ${name}`, async () => {
      await mount(load);
      const band = el().querySelector('section')!;
      expect(band.querySelector('h2')).not.toBeNull();
      expect(el().querySelectorAll('h2').length).toBe(2);
      expect(band.querySelector('a')!.getAttribute('href')).toBe('/personaliza');
    });
  }

  it('should send the band link to /personaliza', async () => {
    await mount(() => Promise.resolve(UNITS));
    const spy = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    (el().querySelector('section a') as HTMLAnchorElement).click();
    expect(spy.calls.mostRecent().args[0].toString()).toBe('/personaliza');
  });

  it('should give the band image alternative text, dimensions and no heavy shadow', async () => {
    await mount(() => Promise.resolve(UNITS));
    const image = el().querySelector('section img') as HTMLImageElement;
    expect(image.alt.length).toBeGreaterThan(0);
    expect(image.getAttribute('src')).toContain('images/home/rc-relax.png');
    expect(image.getAttribute('width')).toBe('512');
    expect(el().innerHTML).not.toContain('shadow-lg');
  });

  it('should make the band link 44px tall and keep the page light, not Deep Moss', async () => {
    await mount(() => Promise.resolve(UNITS));
    const band = el().querySelector('section')!;
    expect(band.className).toContain('bg-surface-container');
    expect(band.className).not.toContain('bg-deep-moss');
    expect(band.querySelector('a')!.className).toContain('min-h-11');
  });

  // Headings and copy
  it('should have a single h1 and the order h1, h2, h3', async () => {
    await mount(() => Promise.resolve(UNITS));
    expect(el().querySelectorAll('h1').length).toBe(1);
    const headings = Array.from(el().querySelectorAll('h1, h2, h3')).map((h) => h.tagName);
    expect(headings.slice(0, 2)).toEqual(['H1', 'H2']);
    expect(el().querySelector('h2.sr-only')!.textContent).toContain('Piezas disponibles');
    expect(headings.indexOf('H3')).toBeGreaterThan(headings.indexOf('H2'));
    expect(el().querySelector('h1 + p')!.textContent!.trim().length).toBeGreaterThan(0);
  });

  it('should switch the texts to English', async () => {
    await mount(() => Promise.resolve(UNITS));
    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(el().querySelector('h1')!.textContent).toContain('Available stock');
    expect(el().querySelector('h2.sr-only')!.textContent).toContain('Available pieces');
  });

  it('should not claim deadlines, immediate delivery or ready-to-ship in any language', async () => {
    const banned = /entrega inmediata|listo para env|24 horas|immediate delivery|ready to ship/i;
    await mount(() => Promise.resolve(UNITS));
    expect(el().textContent).not.toMatch(banned);

    for (const bundle of [es, en]) {
      const strings = Object.values({
        ...flatten(bundle.stock),
        ...flatten(bundle.product),
        description: bundle.seo.stock.description,
      });
      for (const text of strings) {
        expect(text).not.toMatch(banned);
      }
    }
  });

  // Requirement: A piece can be added to the cart
  describe('add to cart', () => {
    // Dos unidades de la pieza «a» y una de la «b».
    const SHELF = [unit('a'), { ...unit('a'), id: 'unit-a2' }, unit('b')];
    const add = (index: number) => {
      cards()[index].querySelector<HTMLButtonElement>('app-button button')!.click();
      fixture.detectChanges();
    };
    const said = () => el().querySelector('[data-testid="cart-feedback"]')!.textContent!.trim();

    beforeEach(() => localStorage.removeItem(CART_STORAGE_KEY));
    afterEach(() => localStorage.removeItem(CART_STORAGE_KEY));

    it('should add the piece without exceeding its available units, and say so', async () => {
      await mount(() => Promise.resolve(SHELF));
      const cart = TestBed.inject(CartService);
      expect(said()).toBe('');

      add(0);
      expect(said()).toBe('«Pieza a» añadida a la cesta. Llevas 1.');
      add(1);
      expect(cart.items()).toEqual([
        jasmine.objectContaining({ quantity: 2, max: 2, source: 'stock' }),
      ]);

      add(0);
      expect(cart.itemCount()).toBe(2);
      expect(said()).toBe('No quedan más unidades de «Pieza a». Llevas 2.');
    });

    it('should show one notice outside the grid, with the way to the cart, keeping the focus', async () => {
      await mount(() => Promise.resolve(SHELF));
      document.body.appendChild(el());
      const button = cards()[2].querySelector<HTMLButtonElement>('app-button button')!;
      button.focus();

      add(2);

      expect(said()).toBe('«Pieza b» añadida a la cesta. Llevas 1.');
      expect(el().querySelectorAll('app-cart-notice').length).toBe(1);
      expect(el().querySelector('app-cart-notice')!.closest('.grid')).toBeNull();
      expect(el().querySelector('app-cart-notice a')!.getAttribute('href')).toBe('/carrito');
      for (const card of cards()) expect(card.textContent).not.toContain('añadida');
      expect(document.activeElement).toBe(button);
      el().remove();
    });

    it('should drop the notice when its line changes, goes or is dismissed', async () => {
      await mount(() => Promise.resolve(SHELF));
      const cart = TestBed.inject(CartService);

      add(0);
      cart.updateQuantity('a', 2);
      fixture.detectChanges();
      expect(said()).toBe('');

      add(2);
      cart.removeItem('b');
      fixture.detectChanges();
      expect(said()).toBe('');

      add(2);
      el().querySelector<HTMLButtonElement>('[data-testid="dismiss"]')!.click();
      fixture.detectChanges();
      expect(said()).toBe('');
    });
  });
});

function flatten(node: object, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === 'string') {
      out[`${prefix}${key}`] = value;
    } else {
      Object.assign(out, flatten(value as object, `${prefix}${key}.`));
    }
  }
  return out;
}
