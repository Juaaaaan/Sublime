import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import {
  BIRTHDAY_COUPON,
  WELCOME_COUPON,
} from '../../shared/consts/promotions/promotions.const';
import { LegalPage } from '../../shared/components/legal-page/legal-page';
import { SellerDetails } from '../../shared/components/seller-details/seller-details';
import { LEGAL_LAST_UPDATED } from '../legal/consts/legal.const';

/**
 * `/terminos-y-condiciones` (change `legal-pages`). Describe el flujo de pedido real: no se paga
 * en la web, se habla antes con la clienta por WhatsApp y se paga despues. Envio, desistimiento,
 * danos y garantia se remiten a `/envios-y-devoluciones` en lugar de repetirse. No promete plazos
 * ni precios. El texto **no ha pasado revision legal**.
 */
@Component({
  selector: 'app-terms',
  imports: [TranslocoPipe, RouterLink, LegalPage, SellerDetails],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './terms.html',
})
export class Terms {
  protected readonly lastUpdated = LEGAL_LAST_UPDATED;
  protected readonly welcome = WELCOME_COUPON;
  protected readonly birthday = BIRTHDAY_COUPON;

  protected readonly linkClass =
    'inline-flex min-h-11 items-center text-deep-moss underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
}
