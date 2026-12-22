import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { CardMedia } from '../../../../shared/components/ui/card-media/card-media';
import { ToteBag } from '../../models/tote-bag.model';

/**
 * Tarjeta de una tote bag (design D-2). Presentacional y **no accionable** (D-5): sin
 * `cursor-pointer`, sin zoom y sin `tabindex`, porque pulsarla no hace nada.
 */
@Component({
  selector: 'app-tote-bag-card',
  imports: [CardMedia, CurrencyPipe, TranslocoPipe],
  templateUrl: './tote-bag-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToteBagCard {
  readonly bag = input.required<ToteBag>();
  /** Primera fila de la rejilla: su foto puede ser el LCP. */
  readonly priority = input(false);
}
