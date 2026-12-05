import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import en from '../../../../public/i18n/en.json';
import es from '../../../../public/i18n/es.json';
import { CartService } from '../../core/services/cart/cart.service';
import { ProductsService } from '../../core/services/products/products.service';
import { CART_STORAGE_KEY, CATALOGUE_LINE_MAX } from '../../shared/consts/cart/cart.const';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import { CollectionWithProducts, Product } from '../../shared/models/products/products.model';
import { Collections } from './collections';

function piece(id: string): Product {
  return {
    id,
    name: `Pieza ${id}`,
    slug: `pieza-${id}`,
    description: '',
    price: 12,
    is_customizable: false,
    badge: null,
    category: null,
    collection: null,
    images: [{ url: `/test-${id}.jpg`, is_primary: true, sort_order: 0 }],
  };
}

const CATALOGUE: CollectionWithProducts[] = [
  {
    id: 'c1',
    name: 'Ethereal Petals',
    slug: 'ethereal-petals',
    description: 'Database one',
    products: [piece('a'), piece('b')],
  },
  {
    id: 'c2',
    name: 'Oceanic Depths',
    slug: 'oceanic-depths',
    description: 'Database two',
    products: [piece('c')],
  },
];

describe('Collections', () => {
  let fixture: ComponentFixture<Collections>;
  const el = () => fixture.nativeElement as HTMLElement;
  const chapters = () => el().querySelectorAll('app-collection-chapter');
  const toggle = (index: number) =>
    chapters()[index].querySelector<HTMLButtonElement>('button[aria-expanded]')!;
  const addButton = (id: string) =>
    Array.from(el().querySelectorAll('app-product-card'))
      .find((card) => card.querySelector('h3')!.textContent!.trim() === `Pieza ${id}`)!
      .querySelector<HTMLButtonElement>('button')!;
  const press = (button: HTMLButtonElement) => {
    button.click();
    fixture.detectChanges();
  };
  /** La etiqueta visible del boton de despliegue; la otra solo reserva su sitio. */
  const label = (button: Element) =>
    button.querySelector('span > span:not(.invisible)')!.textContent!.trim();
  const said = () => el().querySelector('[data-testid="cart-feedback"]')!.textContent!.trim();

  async function mount(
    load: () => Promise<CollectionWithProducts[]>,
    platform = 'browser',
  ): Promise<void> {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [Collections, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: PLATFORM_ID, useValue: platform },
        {
          provide: ProductsService,
          useValue: {
            getCollectionsWithProducts: load,
            getPrimaryImage: (p: Product) => p.images[0]?.url ?? '',
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Collections);
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => {
    registerLocaleData(localeEs);
    localStorage.removeItem(CART_STORAGE_KEY);
  });
  afterEach(() => {
    TestBed.resetTestingModule();
    localStorage.removeItem(CART_STORAGE_KEY);
  });

  it('should show the header and a hidden placeholder, not the empty message, while loading', async () => {
    await mount(() => new Promise<CollectionWithProducts[]>(() => undefined));
    expect(el().querySelector('h1')!.textContent!.trim()).toBe('Colecciones seleccionadas');
    expect(el().querySelector('[aria-hidden="true"]')).not.toBeNull();
    expect(el().querySelector('[role="status"]')!.textContent!.trim()).toBe(
      'Cargando las colecciones…',
    );
    expect(el().textContent).not.toContain(es.collections.states.empty);
  });

  it('should render header and skeleton on the server without reading nor claiming emptiness', async () => {
    const load = jasmine.createSpy('load').and.resolveTo([]);
    await mount(load, 'server');
    const html = el().innerHTML;
    expect(load).not.toHaveBeenCalled();
    expect(html).toContain(es.collections.title_section.title);
    expect(html).toContain(es.collections.title_section.subtitle);
    expect(html).toContain('animate-pulse');
    expect(html).not.toContain(es.collections.states.empty);
    expect(el().querySelector('[role="alert"]')).toBeNull();
  });

  it('should render one chapter per collection, in the order received', async () => {
    await mount(() => Promise.resolve(CATALOGUE));
    expect(Array.from(el().querySelectorAll('h2')).map((h) => h.textContent!.trim())).toEqual([
      'Ethereal Petals',
      'Oceanic Depths',
    ]);
    expect(chapters()[0].textContent).toContain('Capítulo I');
    expect(chapters()[1].textContent).toContain('Capítulo II');
    expect(el().querySelector('.animate-pulse')).toBeNull();
    expect(el().querySelector('[role="status"]')!.textContent!.trim()).toBe('');
  });

  it('should say there are no collections when the catalogue is empty', async () => {
    await mount(() => Promise.resolve([]));
    expect(el().textContent).toContain(es.collections.states.empty);
    expect(el().querySelector('[role="alert"]')).toBeNull();
    expect(el().querySelector('h1')).not.toBeNull();
  });

  it('should announce an error, not emptiness, when the read fails', async () => {
    await mount(() => Promise.reject(new Error('boom')));
    expect(el().querySelector('[role="alert"]')!.textContent).toContain(
      'No hemos podido cargar las colecciones',
    );
    expect(el().textContent).not.toContain(es.collections.states.empty);
    expect(el().textContent).not.toContain('boom');
    expect(el().querySelector('h1')).not.toBeNull();
    expect(chapters().length).toBe(0);
  });

  it('should open each collection independently', async () => {
    await mount(() => Promise.resolve(CATALOGUE));
    press(toggle(1));
    expect(toggle(0).getAttribute('aria-expanded')).toBe('false');
    expect(toggle(1).getAttribute('aria-expanded')).toBe('true');
    expect(toggle(0).getAttribute('aria-controls')).not.toBe(
      toggle(1).getAttribute('aria-controls'),
    );
    expect(el().querySelectorAll('app-product-card').length).toBe(1);
  });

  it('should add a revealed piece as made to order and confirm it, keeping the focus', async () => {
    await mount(() => Promise.resolve(CATALOGUE));
    document.body.appendChild(el());
    const cart = TestBed.inject(CartService);
    press(toggle(0));
    expect(said()).toBe('');

    const button = addButton('a');
    button.focus();
    press(button);

    expect(cart.items()).toEqual([jasmine.objectContaining({ quantity: 1, source: 'catalogue' })]);
    expect(said()).toBe('«Pieza a» añadida a la cesta. Llevas 1.');
    expect(el().querySelector('app-cart-notice a')!.getAttribute('href')).toBe('/carrito');
    expect(document.activeElement).toBe(button);

    el().querySelector<HTMLButtonElement>('[data-testid="dismiss"]')!.click();
    fixture.detectChanges();
    expect(said()).toBe('');
    el().remove();
  });

  it('should count repeated adds and stop at the ten per piece limit, saying so', async () => {
    await mount(() => Promise.resolve(CATALOGUE));
    const cart = TestBed.inject(CartService);
    press(toggle(0));

    press(addButton('a'));
    press(addButton('a'));
    expect(said()).toBe('«Pieza a» añadida a la cesta. Llevas 2.');

    for (let i = 2; i < CATALOGUE_LINE_MAX; i++) press(addButton('a'));
    expect(said()).toBe(`«Pieza a» añadida a la cesta. Llevas ${CATALOGUE_LINE_MAX}.`);

    press(addButton('a'));
    expect(said()).toBe(
      `Llevas ${CATALOGUE_LINE_MAX} de «Pieza a», el máximo por pieza desde la web.`,
    );
    expect(cart.items().length).toBe(1);
    expect(cart.items()[0].quantity).toBe(CATALOGUE_LINE_MAX);
  });

  it('should keep the pieces open and retranslate them when the language changes', async () => {
    await mount(() => Promise.resolve(CATALOGUE));
    press(toggle(0));
    const button = toggle(0);

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(toggle(0)).toBe(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(label(button)).toBe('Hide the pieces in Ethereal Petals');
    expect(toggle(1).getAttribute('aria-expanded')).toBe('false');
    expect(chapters()[0].querySelectorAll('app-product-card').length).toBe(2);
    expect(addButton('a').textContent).toContain('Add to cart');
    expect(chapters()[0].textContent).toContain(
      'A collection inspired by the fleeting beauty of spring',
    );
  });

  it('should keep a single h1, h2 per collection and h3 per piece, with no dead control', async () => {
    await mount(() => Promise.resolve(CATALOGUE));
    press(toggle(0));
    press(toggle(1));
    expect(Array.from(el().querySelectorAll('h1, h2, h3, h4')).map((h) => h.tagName)).toEqual([
      'H1',
      'H2',
      'H3',
      'H3',
      'H2',
      'H3',
    ]);
    // Dos despliegues, tres «Anadir» y el cierre del aviso si lo hubiera: nada mas.
    const buttons = Array.from(el().querySelectorAll('button')).filter(
      (b) => !b.closest('app-cart-notice'),
    );
    expect(buttons.length).toBe(5);
  });

  it('should switch interface and alternative texts to English', async () => {
    await mount(() => Promise.resolve(CATALOGUE));
    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el().querySelector('h1')!.textContent).toContain('Selected Collections');
    expect(label(toggle(0))).toBe('Show the pieces in Ethereal Petals');
    expect(el().querySelector('app-collection-chapter img')!.getAttribute('alt')).toBe(
      'Photo of the piece "Pieza a", from the Ethereal Petals collection',
    );
  });

  it('should keep both languages in parity and make no unconfirmed claims', () => {
    const keys = (node: object, prefix = ''): string[] =>
      Object.entries(node).flatMap(([key, value]) =>
        typeof value === 'string' ? [prefix + key] : keys(value, `${prefix}${key}.`),
      );
    expect(keys(es.collections).sort()).toEqual(keys(en.collections).sort());

    const banned =
      /alta calidad|high.quality|amarill|yellow|\bUV\b|\beco\b|biol[oó]gic|bio-based|sostenible|sustainable|huerto|garden|ba[ñn]ad[ao]|plated|plata|silver|\boro\b|gold|[uú]nic[ao]s? en|one of a kind|id[eé]ntic|identical/i;
    const flowerClaim = /cada pieza alberga|houses a\b|[uú]nica flor|single\b[^."]*\bblossom/i;
    for (const bundle of [es, en]) {
      const text = JSON.stringify([bundle.collections, bundle.seo.collections]);
      expect(text).not.toMatch(banned);
      // Ninguna cadena de la interfaz puede volver a afirmar que cada pieza lleva su flor.
      expect(JSON.stringify(bundle)).not.toMatch(flowerClaim);
    }
  });
});
