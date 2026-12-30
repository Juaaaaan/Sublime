import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { ButtonComponent } from '../../../../shared/components/ui/button/button';
import { CardMedia } from '../../../../shared/components/ui/card-media/card-media';
import { ToteBag } from '../../../../shared/models/totes/tote-bag.model';

/**
 * Tarjeta de una tote bag. Presentacional: no toca la cesta, pide anadir y quien la usa decide.
 * Lo unico accionable es el boton; la foto y el texto no hacen nada.
 */
@Component({
  selector: 'app-tote-bag-card',
  imports: [ButtonComponent, CardMedia, CurrencyPipe, TranslocoPipe],
  templateUrl: './tote-bag-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToteBagCard {
  readonly bag = input.required<ToteBag>();
  /** Primera fila de la rejilla: su foto puede ser el LCP. */
  readonly priority = input(false);
  readonly addToCart = output<void>();
}
