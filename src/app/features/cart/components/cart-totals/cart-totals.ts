import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { ShippingService } from '../../../../core/services/shipping/shipping.service';
import { LangDetectorService } from '../../../../core/services/transloco/lang-detector.service';
import { Callout } from '../../../../shared/components/ui/callout/callout';
import { RadioGroup } from '../../../../shared/components/ui/radio-group/radio-group';
import { formatEuro } from '../../../../shared/consts/shipping/shipping.const';
import { ShippingMethod } from '../../../../shared/models/shipping/shipping.model';
import { RadioOption } from '../../../../shared/models/ui/radio-group.model';
import { shippingParams } from '../../utils/shipping-params';
import { CartCoupon } from '../cart-coupon/cart-coupon';

/** Aviso de envio gratis, eleccion de modalidad, cupon y resumen de importes de `/carrito`. */
@Component({
  selector: 'app-cart-totals',
  imports: [Callout, CartCoupon, RadioGroup, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-md' },
  templateUrl: './cart-totals.html',
})
export class CartTotals {
  private readonly shipping = inject(ShippingService);
  private readonly transloco = inject(TranslocoService);
  private readonly lang = inject(LangDetectorService).activeLang;

  readonly method = input.required<ShippingMethod>();
  readonly subtotal = input.required<number>();
  readonly cost = input.required<number>();
  readonly total = input.required<number>();
  /** Lo que descuenta el cupon `couponCode`; sin cupon no hay linea. */
  readonly discount = input(0);
  readonly couponCode = input('');

  readonly methodChange = output<ShippingMethod>();

  /** Emiten cuando el JSON del idioma ya esta cargado: antes no se traduce nada. */
  private readonly labels = toSignal(this.transloco.selectTranslateObject('shipping'));
  private readonly hints = toSignal(this.transloco.selectTranslateObject('cartPage.delivery'));

  protected readonly params = computed(() => shippingParams(this.lang()));

  protected readonly options = computed<RadioOption[]>(() => {
    const loaded = this.labels() && this.hints();
    const params = this.params();
    return this.shipping.options.map(({ method, label }) => ({
      value: method,
      label: loaded ? this.transloco.translate(label) : '',
      description: loaded
        ? this.transloco.translate(`cartPage.delivery.${method}Hint`, params)
        : '',
    }));
  });

  /** Que decir sobre el envio gratis con la modalidad y el subtotal de ahora. */
  protected readonly notice = computed(() => {
    if (this.method() === 'hand') return { key: 'cartPage.notice.hand', params: {} };

    const remaining = this.shipping.remainingForFreeShipping(this.subtotal());
    return remaining > 0
      ? {
          key: 'cartPage.notice.remaining',
          params: { amount: formatEuro(remaining, this.lang()) },
        }
      : { key: 'cartPage.notice.reached', params: {} };
  });

  protected readonly subtotalLabel = computed(() => formatEuro(this.subtotal(), this.lang()));
  protected readonly discountLabel = computed(() => formatEuro(-this.discount(), this.lang()));
  protected readonly costLabel = computed(() =>
    this.cost() > 0 ? formatEuro(this.cost(), this.lang()) : '',
  );
  protected readonly totalLabel = computed(() => formatEuro(this.total(), this.lang()));

  protected select(value: string): void {
    const option = this.shipping.options.find((o) => o.method === value);
    if (option) this.methodChange.emit(option.method);
  }
}
