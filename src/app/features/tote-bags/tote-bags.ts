import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { CartService } from '../../core/services/cart/cart.service';
import { CartNotice } from '../../shared/components/cart-notice/cart-notice';
import { AddFeedback, addFeedback, currentFeedback } from '../../shared/utils/cart/add-feedback';
import { ToteBag } from '../../shared/models/totes/tote-bag.model';
import { ToteBagCard } from './components/tote-bag-card/tote-bag-card';
import { TOTE_BAGS, toteCartProduct } from '../../shared/consts/totes/tote-bags.const';

/**
 * Pagina `/tote-bags` (frame de Stitch `21872b191e3e4c0cad57ca86ecc11197`). Solo el `<main>`:
 * cabecera y pie los pone el layout. Las cuatro bolsas salen de `TOTE_BAGS`.
 */
@Component({
  selector: 'app-tote-bags',
  imports: [CartNotice, TranslocoPipe, ToteBagCard],
  templateUrl: './tote-bags.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToteBags {
  readonly bags = TOTE_BAGS;
  /** La primera fila en `xl`; `priority` no cambia tras crear la imagen (NG02953). */
  readonly priorityCount = 4;

  private readonly cart = inject(CartService);

  /** Resultado de la ultima pulsacion de «Anadir a la cesta». */
  readonly feedback = signal<AddFeedback | null>(null);
  readonly notice = computed(() => currentFeedback(this.feedback(), this.cart.items()));

  add(bag: ToteBag): void {
    const product = toteCartProduct(bag);
    const added = this.cart.addItem(product);
    this.feedback.set(addFeedback(product, added, this.cart.items()));
  }
}
