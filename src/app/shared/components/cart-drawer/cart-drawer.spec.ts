import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { Router, provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TRANSLOCO_CONST_CONFIG } from '../../consts/translations/transloco.const';
import { CartDrawerComponent } from './cart-drawer';
import { CartService } from '../../../core/services/cart/cart.service';
import { CART_STORAGE_KEY } from '../../consts/cart/cart.const';
import { Product } from '../../models/products/products.model';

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

const mockProduct2: Product = {
  id: 'p2',
  name: 'Ocean Pendant',
  slug: 'ocean-pendant',
  description: 'A blue pendant',
  price: 40,
  is_customizable: false,
  badge: null,
  category: null,
  collection: null,
  images: [],
};

describe('CartDrawerComponent', () => {
  let component: CartDrawerComponent;
  let fixture: ComponentFixture<CartDrawerComponent>;
  let cartService: CartService;

  const el = () => fixture.nativeElement as HTMLElement;
  const dialog = () => el().querySelector('dialog');
  const q = <T extends HTMLElement = HTMLButtonElement>(selector: string) =>
    el().querySelector<T>(selector)!;
  const clean = (node: Element) => (node.textContent ?? '').replace(/\s+/g, ' ').trim();

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function open(): Promise<void> {
    fixture.componentRef.setInput('isOpen', true);
    await settle();
  }

  beforeEach(async () => {
    localStorage.removeItem(CART_STORAGE_KEY);

    await TestBed.configureTestingModule({
      imports: [CartDrawerComponent, TranslocoTestingModule.forRoot(TRANSLOCO_CONST_CONFIG)],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CartDrawerComponent);
    component = fixture.componentInstance;
    cartService = TestBed.inject(CartService);
    await settle();
  });

  afterEach(() => {
    dialog()?.close();
    fixture.destroy();
    cartService.clear();
    localStorage.removeItem(CART_STORAGE_KEY);
    document.body.style.overflow = '';
  });

  describe('dialog behaviour', () => {
    it('should render nothing while closed', () => {
      expect(dialog()).toBeNull();
    });

    it('should open as a modal dialog named by its title, with the focus inside', async () => {
      await open();

      const panel = dialog()!;
      expect(panel.matches(':modal')).toBeTrue();
      expect(panel.getAttribute('aria-modal')).toBe('true');
      expect(clean(el().querySelector(`#${panel.getAttribute('aria-labelledby')}`)!)).toBe(
        'Tu cesta',
      );
      expect(panel.contains(document.activeElement)).toBeTrue();
    });

    it('should lock the page scroll only while open', async () => {
      await open();
      expect(document.body.style.overflow).toBe('hidden');

      component.close(dialog()!);
      await settle();
      expect(document.body.style.overflow).toBe('');
    });

    for (const [name, event] of [
      ['Escape', () => new KeyboardEvent('keydown', { key: 'Escape', cancelable: true })],
      ['the native cancel', () => new Event('cancel', { cancelable: true })],
    ] as const) {
      it(`should close with ${name} and give the focus back to the opener`, async () => {
        const opener = document.body.appendChild(document.createElement('button'));
        opener.focus();
        await open();

        const sent = event();
        dialog()!.dispatchEvent(sent);

        expect(sent.defaultPrevented).toBeTrue();
        expect(component.isOpen()).toBeFalse();
        expect(document.activeElement).toBe(opener);
        opener.remove();
      });
    }

    it('should close with the close button', async () => {
      await open();
      q('[data-testid="close"]').click();

      expect(component.isOpen()).toBeFalse();
    });

    it('should close on a backdrop click but not on a click inside the panel', async () => {
      await open();

      q<HTMLElement>('h2').click();
      expect(component.isOpen()).toBeTrue();

      dialog()!.click();
      expect(component.isOpen()).toBeFalse();
    });
  });

  describe('contents', () => {
    it('should show name, unit price, quantity and amount of each line', async () => {
      cartService.addItem(mockProduct);
      cartService.addItem(mockProduct);
      await open();

      const row = clean(q<HTMLElement>('li'));
      expect(row).toContain('Ethereal Ring');
      expect(row).toContain('25,00 € por unidad');
      expect(row).toContain('50,00 €');
      expect(row).toContain('Cantidad: 2');
    });

    it('should show only the subtotal and where shipping is calculated', async () => {
      cartService.addItem(mockProduct);
      cartService.addItem(mockProduct2);
      cartService.setShipping('hand');
      await open();

      expect(clean(q<HTMLElement>('[data-testid="subtotal"]'))).toBe('65,00 €');
      expect(el().textContent).toContain('El envío se calcula en la página de la cesta.');
      expect(el().querySelector('input')).toBeNull();
      expect(el().textContent).not.toContain('3,99');
    });

    it('should show the empty message and no link when the cart is empty', async () => {
      await open();

      expect(el().textContent).toContain('Tu cesta está vacía.');
      expect(el().querySelector('a')).toBeNull();
    });

    it('should link to the cart page and close when the link is followed', async () => {
      const router = TestBed.inject(Router);
      const navigate = spyOn(router, 'navigateByUrl').and.resolveTo(true);
      cartService.addItem(mockProduct);
      await open();
      const link = q<HTMLAnchorElement>('a');
      expect(link.getAttribute('href')).toBe('/carrito');

      link.click();

      expect(String(navigate.calls.mostRecent().args[0])).toBe('/carrito');
      expect(component.isOpen()).toBeFalse();
    });

    it('should follow a language change', async () => {
      cartService.addItem(mockProduct);
      await open();

      TestBed.inject(TranslocoService).setActiveLang('en');
      await settle();

      expect(el().textContent).toContain('Your cart');
      expect(el().textContent).toContain('View cart and order');
      expect(clean(q<HTMLElement>('[data-testid="subtotal"]'))).toBe('€25.00');
    });
  });

  describe('quantity controls', () => {
    beforeEach(async () => {
      cartService.addItem(mockProduct);
      await open();
    });

    it('should give the remove control a target of at least 44px both ways', () => {
      const classes = q('[data-testid="remove"]').className.split(/\s+/);

      expect(classes).toContain('min-h-11');
      expect(classes).toContain('min-w-11');
    });

    it('should raise and lower the quantity', async () => {
      q('[data-testid="increase"]').click();
      await settle();
      expect(cartService.itemCount()).toBe(2);

      q('[data-testid="decrease"]').click();
      expect(cartService.itemCount()).toBe(1);
    });

    it('should stop at the maximum of the line', async () => {
      cartService.updateQuantity('p1', 10);
      await settle();
      const increase = q('[data-testid="increase"]');
      expect(increase.getAttribute('aria-disabled')).toBe('true');

      increase.click();

      expect(cartService.itemCount()).toBe(10);
    });

    const status = () => clean(q<HTMLElement>('[data-testid="drawer-status"]'));

    it('should not remove the line with decrease at one', async () => {
      const decrease = q('[data-testid="decrease"]');
      expect(decrease.getAttribute('aria-disabled')).toBe('true');

      decrease.click();
      await settle();

      expect(cartService.itemCount()).toBe(1);
      expect(status()).toBe('');
    });

    it('should remove the line only with remove, announce it and keep the focus in', async () => {
      q('[data-testid="remove"]').focus();
      q('[data-testid="remove"]').click();
      await settle();

      expect(cartService.items().length).toBe(0);
      expect(status()).toBe('Ethereal Ring retirada de la cesta.');
      expect(q('[data-testid="drawer-status"]').closest('dialog')).toBeTruthy();
      expect(document.activeElement).toBe(q('[data-testid="close"]'));
    });

    it('should announce a new quantity, and forget it once closed', async () => {
      q('[data-testid="increase"]').click();
      await settle();
      expect(status()).toBe('Ethereal Ring: cantidad 2.');

      q('[data-testid="close"]').click();
      await settle();
      component.isOpen.set(true);
      await settle();

      expect(status()).toBe('');
    });

    it('should show why it cannot raise further, tied to the button', async () => {
      const increase = () => q('[data-testid="increase"]');
      expect(increase().hasAttribute('aria-describedby')).toBeFalse();

      cartService.updateQuantity('p1', 10);
      await settle();

      const reason = el().querySelector(`#${increase().getAttribute('aria-describedby')}`)!;
      expect(clean(reason)).toBe('Desde la web se pueden pedir hasta 10 unidades de cada pieza.');
    });

    it('should explain the limit of a stock line', async () => {
      cartService.addStockItem(mockProduct2, 1);
      await settle();

      expect(el().textContent).toContain('No quedan más unidades disponibles de esta pieza.');
    });

    it('should name the controls after the piece', () => {
      expect(q('[data-testid="increase"]').getAttribute('aria-label')).toBe(
        'Sumar una unidad de Ethereal Ring',
      );
      expect(clean(q('[data-testid="remove"]'))).toBe('Retirar Ethereal Ring');
    });
  });

  describe('slide', () => {
    const classes = () => Array.from(dialog()!.classList);

    function stubReducedMotion(reduce: boolean): void {
      const real = window.matchMedia.bind(window);
      spyOn(window, 'matchMedia').and.callFake((query: string) =>
        query.includes('reduced-motion') ? ({ matches: reduce } as MediaQueryList) : real(query),
      );
    }

    async function openFresh(reduce: boolean) {
      stubReducedMotion(reduce);
      const other = TestBed.createComponent(CartDrawerComponent);
      other.componentRef.setInput('isOpen', true);
      other.detectChanges();
      await other.whenStable();
      return other;
    }

    it('should slide in from the right with CSS and no animation module', async () => {
      await open();

      expect(classes()).toContain('translate-x-0');
      expect(classes()).not.toContain('translate-x-full');
      expect(classes()).toContain('transition-transform');
      expect(classes()).toContain('duration-300');
      expect(classes()).toContain('starting:translate-x-full');
    });

    it('should let a reduced-motion preference skip the transition', async () => {
      await open();

      expect(classes()).toContain('motion-reduce:transition-none');
    });

    it('should slide out and stay mounted until the exit has finished', async () => {
      jasmine.clock().install();
      try {
        await open();
        component.close(dialog()!);
        await settle();

        expect(dialog()).not.toBeNull();
        expect(classes()).toContain('translate-x-full');
        expect(classes()).not.toContain('translate-x-0');

        jasmine.clock().tick(319);
        await settle();
        expect(dialog()).not.toBeNull();

        jasmine.clock().tick(1);
        await settle();
        expect(dialog()).toBeNull();
      } finally {
        jasmine.clock().uninstall();
      }
    });

    it('should unmount at once with reduced motion', async () => {
      jasmine.clock().install();
      try {
        const other = await openFresh(true);
        other.componentRef.setInput('isOpen', false);
        other.detectChanges();
        jasmine.clock().tick(0);
        other.detectChanges();

        expect((other.nativeElement as HTMLElement).querySelector('dialog')).toBeNull();
        other.destroy();
      } finally {
        jasmine.clock().uninstall();
      }
    });

    it('should reopen as a modal when reopened during the exit', async () => {
      jasmine.clock().install();
      try {
        await open();
        component.close(dialog()!);
        await settle();
        expect(dialog()!.open).toBeFalse();

        component.isOpen.set(true);
        await settle();
        jasmine.clock().tick(1000);
        await settle();

        expect(dialog()!.matches(':modal')).toBeTrue();
        expect(classes()).toContain('translate-x-0');
        expect(document.body.style.overflow).toBe('hidden');
      } finally {
        jasmine.clock().uninstall();
      }
    });

    it('should leave the dialog mounted when closed from outside and then remove it', async () => {
      jasmine.clock().install();
      try {
        await open();
        component.isOpen.set(false);
        await settle();
        expect(dialog()).not.toBeNull();

        jasmine.clock().tick(320);
        await settle();
        expect(dialog()).toBeNull();
        expect(document.body.style.overflow).toBe('');

        component.isOpen.set(true);
        await settle();
        expect(dialog()!.matches(':modal')).toBeTrue();
      } finally {
        jasmine.clock().uninstall();
      }
    });
  });
});
