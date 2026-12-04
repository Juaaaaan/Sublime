import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { environment } from '../../../../../environments/environment';
import { LangDetectorService } from '../../../../core/services/transloco/lang-detector.service';
import { ButtonLinkDirective } from '../../../../shared/components/ui/button/button-link';
import { Chip } from '../../../../shared/components/ui/chip/chip';
import { formatEuro, roundToCents } from '../../../../shared/consts/shipping/shipping.const';
import { CartItem } from '../../../../shared/models/cart/cart.model';
import { ShippingMethod } from '../../../../shared/models/shipping/shipping.model';
import { buildWhatsAppUrl } from '../../../../shared/utils/whatsapp/whatsapp-url';
import { CART_PAYMENT_METHODS, CART_PROCESS_STEPS } from '../../consts/cart-page.const';
import { CartMessageLabels, composeCartMessage } from '../../utils/cart-message';
import { shippingParams } from '../../utils/shipping-params';

/**
 * Columna de pedido de `/carrito`: proceso, enlace a WhatsApp con su vista previa, metodos de
 * abono y regla de devoluciones (la misma cadena que publica Cuidados, con enlace a la politica). La web no registra el
 * pedido, no cobra, no vacia la cesta y no sabe si el mensaje se envio (D-7).
 */
@Component({
  selector: 'app-cart-order',
  imports: [ButtonLinkDirective, Chip, RouterLink, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-md' },
  templateUrl: './cart-order.html',
})
export class CartOrder {
  private readonly transloco = inject(TranslocoService);
  private readonly lang = inject(LangDetectorService).activeLang;

  readonly items = input.required<readonly CartItem[]>();
  readonly method = input.required<ShippingMethod>();
  readonly subtotal = input.required<number>();
  readonly cost = input.required<number>();
  readonly total = input.required<number>();
  /** La cesta aun se esta contrastando con el catalogo. El pedido sigue disponible. */
  readonly checking = input(false);

  protected readonly steps = CART_PROCESS_STEPS;
  protected readonly payments = CART_PAYMENT_METHODS;
  protected readonly params = computed(() => shippingParams(this.lang()));

  private readonly draft = toSignal(
    this.transloco.selectTranslateObject<CartMessageLabels>('cartPage.draft'),
  );

  /** Vacio hasta que el idioma esta cargado: nunca se escriben claves crudas. */
  protected readonly message = computed(() => {
    const labels = this.draft();
    if (!labels) return '';

    const lang = this.lang();
    const money = (value: number) => formatEuro(value, lang);
    return composeCartMessage(labels, {
      lines: this.items().map((line) => ({
        name: line.product.name,
        quantity: line.quantity,
        amountLabel: money(roundToCents(line.product.price * line.quantity)),
      })),
      subtotalLabel: money(this.subtotal()),
      methodLabel: this.transloco.translate(`shipping.${this.method()}`),
      shippingLabel: this.cost() > 0 ? money(this.cost()) : this.transloco.translate('cart.free'),
      totalLabel: money(this.total()),
    });
  });

  protected readonly orderUrl = computed(() =>
    buildWhatsAppUrl(environment.contact.whatsappNumber, this.message()),
  );
}
