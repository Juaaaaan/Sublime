import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { LangDetectorService } from '../../../../core/services/transloco/lang-detector.service';
import { CardMedia } from '../../../../shared/components/ui/card-media/card-media';
import { formatEuro, roundToCents } from '../../../../shared/consts/shipping/shipping.const';
import { CartItem } from '../../../../shared/models/cart/cart.model';

/**
 * Una linea de `/carrito`: foto, nombre, precio, cantidad e importe. Presentacional: pide los
 * cambios y no toca la cesta. En el limite el boton usa `aria-disabled` y no `disabled`, para que
 * quien lo ha pulsado no pierda el foco, y el motivo queda escrito y asociado.
 */
@Component({
  selector: 'app-cart-line',
  imports: [CardMedia, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './cart-line.html',
})
export class CartLine {
  private readonly lang = inject(LangDetectorService).activeLang;

  readonly line = input.required<CartItem>();
  readonly imageUrl = input('');

  readonly quantityChange = output<number>();
  readonly removed = output<void>();

  protected readonly atMin = computed(() => this.line().quantity <= 1);
  protected readonly atMax = computed(() => this.line().quantity >= this.line().max);

  protected readonly priceLabel = computed(() =>
    formatEuro(this.line().product.price, this.lang()),
  );
  protected readonly amountLabel = computed(() =>
    formatEuro(roundToCents(this.line().product.price * this.line().quantity), this.lang()),
  );

  protected readonly limitId = computed(() => `cart-line-limit-${this.line().product.id}`);
  protected readonly limitKey = computed(() =>
    this.line().source === 'stock' ? 'cart.line.limitStock' : 'cart.line.limitCatalogue',
  );

  protected decrease(): void {
    if (!this.atMin()) this.quantityChange.emit(this.line().quantity - 1);
  }

  protected increase(): void {
    if (!this.atMax()) this.quantityChange.emit(this.line().quantity + 1);
  }
}
