import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { routes } from '../../app.routes';
import { CartService } from '../../core/services/cart/cart.service';
import { ProductsService } from '../../core/services/products/products.service';
import { CART_STORAGE_KEY } from '../../shared/consts/cart/cart.const';
import { TRANSLOCO_CONST_CONFIG } from '../../shared/consts/translations/transloco.const';
import { CartItem } from '../../shared/models/cart/cart.model';
import { Product, StockItem } from '../../shared/models/products/products.model';
import { ShippingMethod } from '../../shared/models/shipping/shipping.model';
import { Cart } from './cart';

function product(id: string, price: number, name = `Pieza ${id}`): Product {
  return {
    id,
    name,
    slug: `pieza-${id}`,
    description: '',
    price,
    is_customizable: false,
    badge: null,
    category: null,
    collection: null,
    images: [],
  };
}

function line(item: Product, quantity = 1, source: CartItem['source'] = 'catalogue', max = 10) {
  return { product: item, quantity, max, source };
}

const RING = product('a', 20, 'Anillo «Brumá» & flor');
const PENDANT = product('b', 4.99, 'Colgante Ñandú');

describe('Cart page', () => {
  let fixture: ComponentFixture<Cart>;
  const el = () => fixture.nativeElement as HTMLElement;
  const q = <T extends HTMLElement = HTMLElement>(selector: string) =>
    el().querySelector<T>(selector)!;
  const all = <T extends HTMLElement = HTMLElement>(selector: string) =>
    Array.from(el().querySelectorAll<T>(selector));
  const text = () => (el().textContent ?? '').replace(/\s+/g, ' ');
  const clean = (value: string | null) => (value ?? '').replace(/\s+/g, ' ').trim();
  const amount = (id: string) => clean(q(`[data-testid="${id}"]`).textContent);

  async function settle(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      fixture.detectChanges();
      await new Promise((resolve) => setTimeout(resolve));
      await fixture.whenStable();
    }
  }

  interface Setup {
    lines?: CartItem[];
    shipping?: ShippingMethod;
    catalogue?: () => Promise<Product[]>;
    stock?: () => Promise<StockItem[]>;
    platform?: string;
  }

  async function mount(setup: Setup = {}): Promise<void> {
    const lines = setup.lines ?? [];
    if (lines.length || setup.shipping) {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify({ lines, shipping: setup.shipping ?? 'mainland' }),
      );
    }
    await TestBed.configureTestingModule({
      imports: [Cart, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: PLATFORM_ID, useValue: setup.platform ?? 'browser' },
        {
          provide: ProductsService,
          useValue: {
            getAllProducts:
              setup.catalogue ?? (() => Promise.resolve(lines.map((item) => item.product))),
            getAvailableStock: setup.stock ?? (() => Promise.resolve([])),
            getPrimaryImage: () => '',
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Cart);
    document.body.appendChild(el());
    await settle();
  }

  async function click(target: HTMLElement): Promise<void> {
    target.click();
    await settle();
  }

  async function english(): Promise<void> {
    TestBed.inject(TranslocoService).setActiveLang('en');
    await settle();
  }

  const message = () => q('[data-testid="message-preview"]').textContent ?? '';
  const href = () => q<HTMLAnchorElement>('[data-testid="order-link"]').getAttribute('href')!;

  beforeEach(() => {
    registerLocaleData(localeEs);
    localStorage.removeItem(CART_STORAGE_KEY);
  });

  afterEach(() => {
    // El caso de la ruta no monta nada.
    (fixture?.nativeElement as HTMLElement | undefined)?.remove();
    localStorage.removeItem(CART_STORAGE_KEY);
  });

  describe('route', () => {
    it('should be a lazy child route with its own title key', async () => {
      const route = routes[0].children!.find((r) => r.path === 'carrito')!;

      expect(route.data).toEqual({ seo: 'cart', noindex: true });
      expect(route.component).toBeUndefined();
      expect(await route.loadComponent!()).toBe(Cart);
    });
  });

  describe('states', () => {
    it('should say it is loading, not empty, in the server render', async () => {
      await mount({ platform: 'server', lines: [line(RING)] });

      expect(fixture.componentInstance.state()).toBe('loading');
      expect(text()).toContain('Cargando tu cesta…');
      expect(text()).not.toContain('vacía');
      expect(all('app-cart-line').length).toBe(0);
      expect(all('h1').length).toBe(1);
    });

    it('should say it is empty and offer the stock and the jewellery, with no order link', async () => {
      await mount();

      expect(fixture.componentInstance.state()).toBe('empty');
      expect(text()).toContain('Tu cesta está vacía.');
      expect(q('a[href="/stock"]')).toBeTruthy();
      expect(all('a[href="/joyeria"]').length).toBeGreaterThan(0);
      expect(el().querySelector('[data-testid="order-link"]')).toBeNull();
      expect(el().querySelector('app-cart-order')).toBeNull();
      expect(all('h1').length).toBe(1);
    });

    it('should list the saved lines with name, unit price, quantity and amount', async () => {
      await mount({ lines: [line(RING, 2), line(PENDANT)] });

      expect(fixture.componentInstance.state()).toBe('ready');
      const [first] = all('app-cart-line');
      expect(clean(first.querySelector('h3')!.textContent)).toBe(RING.name);
      expect(clean(first.textContent)).toContain('20,00 € por unidad');
      expect(clean(first.textContent)).toContain('Cantidad: 2');
      expect(clean(first.textContent)).toContain('Importe: 40,00 €');
      expect(text()).toContain('Piezas seleccionadas (3)');
    });
  });

  describe('lines', () => {
    it('should raise and lower the quantity, amounts included, and announce it', async () => {
      await mount({ lines: [line(RING)] });

      await click(q('[data-testid="increase"]'));
      expect(TestBed.inject(CartService).itemCount()).toBe(2);
      expect(amount('subtotal')).toBe('40,00 €');
      expect(amount('announcement')).toBe(`${RING.name}: cantidad 2.`);

      await click(q('[data-testid="decrease"]'));
      expect(amount('subtotal')).toBe('20,00 €');
      expect(amount('announcement')).toBe(`${RING.name}: cantidad 1.`);
    });

    it('should not go below one, and keep the focusable control', async () => {
      await mount({ lines: [line(RING)] });
      const decrease = q<HTMLButtonElement>('[data-testid="decrease"]');

      await click(decrease);

      expect(decrease.getAttribute('aria-disabled')).toBe('true');
      expect(decrease.disabled).toBeFalse();
      expect(TestBed.inject(CartService).itemCount()).toBe(1);
    });

    it('should stop at the available units of a stock piece and explain why', async () => {
      await mount({
        lines: [line(RING, 2, 'stock', 2)],
        stock: () =>
          Promise.resolve([
            { id: 'u1', status: 'available', product: RING },
            { id: 'u2', status: 'available', product: RING },
          ]),
      });
      const increase = q<HTMLButtonElement>('[data-testid="increase"]');

      await click(increase);

      expect(increase.getAttribute('aria-disabled')).toBe('true');
      expect(TestBed.inject(CartService).itemCount()).toBe(2);
      const reason = document.getElementById(increase.getAttribute('aria-describedby')!)!;
      expect(clean(reason.textContent)).toBe('No quedan más unidades disponibles de esta pieza.');
    });

    it('should explain the limit of a made to order piece', async () => {
      await mount({ lines: [line(RING, 10)] });

      expect(text()).toContain('Desde la web se pueden pedir hasta 10 unidades de cada pieza.');
    });

    it('should name every control after its piece', async () => {
      await mount({ lines: [line(PENDANT)] });

      expect(q('[data-testid="increase"]').getAttribute('aria-label')).toBe(
        'Sumar una unidad de Colgante Ñandú',
      );
      expect(q('[data-testid="decrease"]').getAttribute('aria-label')).toBe(
        'Quitar una unidad de Colgante Ñandú',
      );
      expect(clean(q('[data-testid="remove"]').textContent)).toBe('Retirar Colgante Ñandú');
    });

    it('should remove a line, announce it and move the focus to the heading', async () => {
      await mount({ lines: [line(RING), line(PENDANT)] });

      await click(q('[data-testid="remove"]'));

      expect(all('app-cart-line').length).toBe(1);
      expect(amount('subtotal')).toBe('4,99 €');
      expect(amount('announcement')).toBe(`${RING.name} retirada de la cesta.`);
      expect(document.activeElement?.id).toBe('cart-lines-title');
    });

    it('should empty the cart, announce it and focus the empty heading', async () => {
      await mount({ lines: [line(RING), line(PENDANT)], shipping: 'hand' });

      await click(q('[data-testid="clear"]'));

      expect(fixture.componentInstance.state()).toBe('empty');
      expect(amount('announcement')).toBe('Cesta vaciada.');
      expect(document.activeElement?.textContent).toContain('Tu cesta está vacía.');
      expect(TestBed.inject(CartService).shipping()).toBe('hand');
    });
  });

  describe('emptying', () => {
    const undo = () =>
      all('app-button button').find((button) => clean(button.textContent) === 'Deshacer');

    it('should offer the emptying as a link after the lines', async () => {
      await mount({ lines: [line(RING)] });
      const clear = q('[data-testid="clear"]');

      expect(clear.className).toContain('underline');
      expect(clear.className).toContain('min-h-11');
      expect(clear.previousElementSibling!.tagName).toBe('UL');
    });

    it('should bring the lines back, announce it and focus their heading', async () => {
      await mount({ lines: [line(RING, 2), line(PENDANT)] });
      await click(q('[data-testid="clear"]'));
      expect(text()).toContain('Has vaciado la cesta.');

      await click(undo()!);

      expect(all('app-cart-line').length).toBe(2);
      expect(TestBed.inject(CartService).itemCount()).toBe(3);
      expect(amount('announcement')).toBe('Cesta recuperada.');
      expect(document.activeElement?.id).toBe('cart-lines-title');
    });

    it('should withdraw the offer once the cart changes again', async () => {
      await mount({ lines: [line(RING)] });
      await click(q('[data-testid="clear"]'));
      const cart = TestBed.inject(CartService);

      cart.addItem(PENDANT);
      await settle();
      cart.removeItem(PENDANT.id);
      await settle();

      expect(undo()).toBeUndefined();
      fixture.componentInstance.undoClear();
      await settle();
    });

    it('should offer nothing on a cart that was already empty', async () => {
      await mount();

      expect(undo()).toBeUndefined();
      fixture.componentInstance.undoClear();
      expect(fixture.componentInstance.state()).toBe('empty');
    });
  });

  describe('checking the catalogue', () => {
    it('should say it is checking, keeping the order link, until the read ends', async () => {
      let answer!: (value: Product[]) => void;
      await mount({
        lines: [line(RING)],
        catalogue: () => new Promise((resolve) => (answer = resolve)),
      });
      const status = q('[data-testid="checking"]');

      expect(status.getAttribute('role')).toBe('status');
      expect(clean(status.textContent)).toBe('Comprobando precios y disponibilidad…');
      expect(q('[data-testid="order-link"]')).toBeTruthy();

      answer([RING]);
      await settle();

      expect(clean(status.textContent)).toBe('');
    });

    it('should put the order button and its hint before the preview', async () => {
      await mount({ lines: [line(RING)] });
      const link = q('[data-testid="order-link"]');

      expect(link.previousElementSibling!.id).toBe('cart-order-title');
      const follows = (a: Element, b: Element) =>
        !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      expect(follows(link, q('#cart-order-hint'))).toBeTrue();
      expect(follows(q('#cart-order-hint'), q('[data-testid="message-preview"]'))).toBeTrue();
    });
  });

  describe('saved prices', () => {
    it('should update what changed, remove what is gone and say so', async () => {
      await mount({
        lines: [line(RING), line(PENDANT), line(product('c', 7, 'Broche'), 3, 'stock', 3)],
        catalogue: () => Promise.resolve([{ ...RING, price: 25 }]),
        stock: () =>
          Promise.resolve([{ id: 'u1', status: 'available', product: product('c', 7, 'Broche') }]),
      });

      const review = amount('review');
      expect(review).toContain(`${RING.name}: el precio ha cambiado de 20,00 € a 25,00 €.`);
      expect(review).toContain('Colgante Ñandú ya no está disponible y la hemos retirado.');
      expect(review).toContain('Broche: la cantidad pasa de 3 a 1 según las unidades disponibles.');
      expect(all('app-cart-line').length).toBe(2);
      expect(amount('subtotal')).toBe('32,00 €');
    });

    it('should keep the lines and say the price is confirmed later when the read fails', async () => {
      await mount({ lines: [line(RING)], catalogue: () => Promise.reject(new Error('down')) });

      expect(amount('review')).toContain('No hemos podido comprobar los precios.');
      expect(all('app-cart-line').length).toBe(1);
    });

    it('should keep the notice when everything was removed', async () => {
      await mount({ lines: [line(RING)], catalogue: () => Promise.resolve([]) });

      expect(fixture.componentInstance.state()).toBe('empty');
      expect(amount('review')).toContain('ya no está disponible');
    });

    it('should keep a sold out piece as made to order and say so', async () => {
      const brooch = product('c', 7, 'Broche');
      await mount({
        lines: [line(brooch, 2, 'stock', 2)],
        catalogue: () => Promise.resolve([brooch]),
      });

      expect(amount('review')).toContain('sigue en tu cesta como pieza por encargo.');
      expect(all('app-cart-line').length).toBe(1);
    });

    it('should say nothing when nothing changed', async () => {
      await mount({ lines: [line(RING)] });

      expect(amount('review')).toBe('');
    });
  });

  describe('shipping and totals', () => {
    it('should charge 3,99 at 44,99 and say how much is left', async () => {
      await mount({ lines: [line(product('x', 44.99))] });

      expect(amount('subtotal')).toBe('44,99 €');
      expect(amount('shipping-cost')).toBe('3,99 €');
      expect(amount('total')).toBe('48,98 €');
      expect(amount('shipping-notice')).toContain('Te faltan 0,01 € para el envío gratis.');
    });

    it('should ship for free at 45', async () => {
      await mount({ lines: [line(product('x', 45))] });

      expect(amount('shipping-cost')).toBe('Gratis');
      expect(amount('total')).toBe('45,00 €');
      expect(amount('shipping-notice')).toContain('Tu pedido tiene el envío gratis.');
    });

    it('should switch to free hand delivery naming the four towns', async () => {
      await mount({ lines: [line(RING)] });
      const [mainland, hand] = all<HTMLInputElement>('input[type="radio"]');
      expect(mainland.checked).toBeTrue();
      expect(text()).toContain(
        'Gratuita en Perales de Tajuña, Tielmes, Morata de Tajuña y Arganda del Rey.',
      );

      await click(hand);

      expect(TestBed.inject(CartService).shipping()).toBe('hand');
      expect(amount('shipping-cost')).toBe('Gratis');
      expect(amount('total')).toBe('20,00 €');
      expect(amount('shipping-notice')).toContain('La entrega en mano es gratuita');
      expect(message()).toContain('Entrega: Entrega en mano');
    });

    it('should write amounts and labels in English', async () => {
      await mount({ lines: [line(product('x', 44.99))] });

      await english();

      expect(amount('shipping-cost')).toBe('€3.99');
      expect(amount('total')).toBe('€48.98');
      expect(amount('shipping-notice')).toContain('You are €0.01 away from free shipping.');
      expect(text()).toContain('Mainland shipping');
      expect(text()).toContain(
        'Free in Perales de Tajuña, Tielmes, Morata de Tajuña, and Arganda del Rey.',
      );
      expect(message()).toContain('Estimated total: €48.98');
    });
  });

  describe('order', () => {
    it('should preview exactly the text the WhatsApp link carries', async () => {
      await mount({ lines: [line(RING, 2), line(PENDANT)] });

      const url = new URL(href());
      expect(url.host).toBe('wa.me');
      expect(url.searchParams.get('text')).toBe(message());
      const spaced = message().replace(/\u00a0/g, ' ');
      expect(spaced).toContain(`• 2 × ${RING.name}: 40,00 €`);
      expect(spaced).toContain('• 1 × Colgante Ñandú: 4,99 €');
      expect(spaced).toContain('Envío: 3,99 €');
      expect(spaced).toContain('Total estimado: 48,98 €');
    });

    it('should open in a new tab safely, and keep the cart', async () => {
      await mount({ lines: [line(RING)] });
      const link = q<HTMLAnchorElement>('[data-testid="order-link"]');

      expect(link.target).toBe('_blank');
      expect(link.rel).toBe('noopener noreferrer');
      expect(clean(link.textContent)).toBe(
        'Finalizar pedido por WhatsApp (se abre en una pestaña nueva)',
      );
      link.addEventListener('click', (event) => event.preventDefault());
      await click(link);
      expect(TestBed.inject(CartService).itemCount()).toBe(1);
    });

    it('should follow the cart', async () => {
      await mount({ lines: [line(RING)] });

      await click(q('[data-testid="increase"]'));

      expect(new URL(href()).searchParams.get('text')).toContain(`• 2 × ${RING.name}`);
    });

    it('should explain the process, the payment methods and the returns rule', async () => {
      await mount({ lines: [line(RING)] });

      expect(all('ol > li').length).toBe(3);
      expect(all('app-chip').map((chip) => clean(chip.textContent))).toEqual([
        'Bizum',
        'Revolut',
        'Transferencia bancaria',
      ]);
      expect(text()).toContain('Métodos de abono, después de acordar los detalles');
      expect(text()).toContain('Las piezas personalizadas no admiten desistimiento.');
      expect(q('a[href="/contacto"]')).toBeTruthy();
    });

    for (const lang of ['es', 'en']) {
      it(`should make none of the excluded claims (${lang})`, async () => {
        await mount({ lines: [line(RING)] });
        if (lang === 'en') await english();

        expect(`${text()} ${message()}`).not.toMatch(
          /#SCA|referencia|reference|edición limitada|limited edition|340|listo para enviar|ready to (send|ship)|24|48 h|pdf|ester|descargar|download/i,
        );
      });

      it(`should mention a 14-day period only in the returns rule (${lang})`, async () => {
        await mount({ lines: [line(RING)] });
        if (lang === 'en') await english();
        const period = /14 (calendar )?(días|days)/i;
        const rest = el().cloneNode(true) as HTMLElement;
        const returns = rest.querySelector('[aria-labelledby="cart-returns-title"]')!;

        expect(returns.textContent).toMatch(period);
        returns.remove();
        expect(`${rest.textContent} ${message()}`).not.toMatch(period);
      });
    }
  });
});
