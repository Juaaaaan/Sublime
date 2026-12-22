import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { CartRevalidationService } from '../../core/services/cart/cart-revalidation.service';
import { CartService } from '../../core/services/cart/cart.service';
import { ProductsService } from '../../core/services/products/products.service';
import { PromotionsService } from '../../core/services/promotions/promotions.service';
import { ShippingService } from '../../core/services/shipping/shipping.service';
import { LangDetectorService } from '../../core/services/transloco/lang-detector.service';
import { ButtonLinkDirective } from '../../shared/components/ui/button/button-link';
import { ButtonComponent } from '../../shared/components/ui/button/button';
import { Callout } from '../../shared/components/ui/callout/callout';
import { formatEuro } from '../../shared/consts/shipping/shipping.const';
import { CartItem, CartRevalidation } from '../../shared/models/cart/cart.model';
import { CartLine } from './components/cart-line/cart-line';
import { CartOrder } from './components/cart-order/cart-order';
import { CartTotals } from './components/cart-totals/cart-totals';
import { cartTotal } from './utils/cart-total';

/** `loading` hasta que se ha leido lo guardado: antes no se puede afirmar que este vacia. */
export type CartPageState = 'loading' | 'empty' | 'ready';

/** Un texto con sus datos, que traduce la plantilla: asi sigue al cambio de idioma. */
interface Message {
  key: string;
  params?: Record<string, string | number>;
}

/**
 * Pagina `/carrito`: lineas, entrega, importes y pedido por WhatsApp. El servidor pinta el estado
 * `loading`; la cesta se lee y se contrasta con el catalogo despues del primer renderizado (D-2 y
 * D-3 de `cart-whatsapp-checkout`).
 */
@Component({
  selector: 'app-cart',
  imports: [
    ButtonComponent,
    ButtonLinkDirective,
    Callout,
    CartLine,
    CartOrder,
    CartTotals,
    RouterLink,
    TranslocoPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cart.html',
})
export class Cart {
  protected readonly cart = inject(CartService);
  private readonly revalidation = inject(CartRevalidationService);
  private readonly products = inject(ProductsService);
  private readonly shipping = inject(ShippingService);
  private readonly promotions = inject(PromotionsService);
  private readonly lang = inject(LangDetectorService).activeLang;
  private readonly injector = inject(Injector);

  /** El encabezado que recibe el foco cuando desaparece el control que lo tenia. */
  private readonly focusTarget = viewChild<ElementRef<HTMLElement>>('focusTarget');

  readonly state = computed<CartPageState>(() => {
    if (!this.cart.restored()) return 'loading';
    return this.cart.items().length ? 'ready' : 'empty';
  });

  readonly lines = computed(() =>
    this.cart.items().map((item) => ({
      item,
      imageUrl: this.products.getPrimaryImage(item.product),
    })),
  );

  readonly cost = computed(() =>
    this.shipping.calculateCost(this.cart.shipping(), this.cart.total()),
  );
  readonly discount = computed(() => this.promotions.discountFor(this.cart.total()));
  readonly couponCode = computed(() => this.promotions.coupon()?.code ?? '');
  /** La region viva tiene que estar pintada, y vacia, antes de recibir su texto. */
  private readonly rendered = signal(false);

  /** El cupon puesto con la cesta vacia: sin totales, nada mas lo dice. */
  readonly savedCoupon = computed(() =>
    this.rendered() && this.state() === 'empty' ? this.couponCode() : '',
  );
  readonly total = computed(() => cartTotal(this.cart.total(), this.discount(), this.cost()));

  /** Ultimo cambio hecho a mano, para la region viva. */
  readonly announcement = signal<Message | null>(null);

  private readonly review = signal<CartRevalidation | null>(null);

  /** `true` mientras no ha terminado de contrastarse la cesta con el catalogo. */
  readonly checking = signal(true);

  /** Lo que habia antes de vaciar, y la cesta vacia que quedo: si cambia, ya no se ofrece. */
  private readonly cleared = signal<{
    items: readonly CartItem[];
    emptied: readonly CartItem[];
  } | null>(null);
  readonly canUndo = computed(() => this.cleared()?.emptied === this.cart.items());

  /** Lo que cambio al contrastar la cesta con el catalogo, o que no se pudo contrastar. */
  readonly notices = computed<Message[]>(() => {
    const review = this.review();
    if (!review) return [];
    if (review.status === 'unavailable') return [{ key: 'cartPage.review.unavailable' }];

    const lang = this.lang();
    return review.changes.map((change): Message => {
      if (!('from' in change)) {
        return { key: `cartPage.review.${change.kind}`, params: { name: change.name } };
      }
      const isPrice = change.kind === 'price';
      return {
        key: `cartPage.review.${change.kind}`,
        params: {
          name: change.name,
          from: isPrice ? formatEuro(change.from, lang) : change.from,
          to: isPrice ? formatEuro(change.to, lang) : change.to,
        },
      };
    });
  });

  constructor() {
    afterNextRender(() => {
      // El servicio pudo leer el reloj hace horas, en otra pagina.
      this.promotions.refresh();
      this.rendered.set(true);
      void this.revalidate();
    });
  }

  async revalidate(): Promise<void> {
    this.checking.set(true);
    this.review.set(await this.revalidation.revalidate());
    this.checking.set(false);
  }

  setQuantity(line: CartItem, quantity: number): void {
    const { id, name } = line.product;
    this.cart.updateQuantity(id, quantity);
    this.announcement.set({ key: 'cartPage.announce.quantity', params: { name, count: quantity } });
  }

  remove(line: CartItem): void {
    const { id, name } = line.product;
    this.cart.removeItem(id);
    this.announcement.set({ key: 'cartPage.announce.removed', params: { name } });
    this.focusHeading();
  }

  clear(): void {
    const items = this.cart.items();
    this.cart.clear();
    this.cleared.set({ items, emptied: this.cart.items() });
    this.announcement.set({ key: 'cartPage.announce.cleared' });
    this.focusHeading();
  }

  undoClear(): void {
    const cleared = this.cleared();
    if (!cleared) return;

    this.cart.replaceItems(cleared.items);
    this.cleared.set(null);
    this.announcement.set({ key: 'cartPage.announce.restored' });
    this.focusHeading();
    // Pudo vaciarse antes de terminar la comprobacion.
    void this.revalidate();
  }

  private focusHeading(): void {
    afterNextRender(() => this.focusTarget()?.nativeElement.focus(), { injector: this.injector });
  }
}
