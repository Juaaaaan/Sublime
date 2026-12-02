import { CurrencyPipe, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { ToteBag } from '../../models/tote-bag.model';

/**
 * Tarjeta de una tote bag (design D-2). Presentacional y **no accionable** (D-5): sin
 * `cursor-pointer`, sin zoom y sin `tabindex`, porque pulsarla no hace nada.
 */
@Component({
  selector: 'app-tote-bag-card',
  imports: [CurrencyPipe, NgOptimizedImage, TranslocoPipe],
  templateUrl: './tote-bag-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToteBagCard {
  readonly bag = input.required<ToteBag>();
}
