import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { environment } from '../../../environments/environment';
import { LegalPage } from '../../shared/components/legal-page/legal-page';
import { SellerDetails } from '../../shared/components/seller-details/seller-details';
import { LEGAL_LAST_UPDATED } from '../legal/consts/legal.const';

/**
 * `/aviso-legal` (change `legal-pages`): titular, contacto publicado, dominio, objeto del sitio,
 * contenidos y enlaces a terceros. Los datos del titular salen de `SELLER_DATA`; el correo, el
 * telefono y el dominio, de `environment`, que ya los publica en `/contacto`.
 *
 * El texto **no ha pasado revision legal**. Remite a la politica de privacidad y a los
 * terminos con `routerLink`.
 */
@Component({
  selector: 'app-legal-notice',
  imports: [TranslocoPipe, RouterLink, LegalPage, SellerDetails],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './legal-notice.html',
})
export class LegalNotice {
  protected readonly lastUpdated = LEGAL_LAST_UPDATED;
  protected readonly email = environment.contact.email;
  protected readonly phone = environment.contact.whatsappDisplay;
  protected readonly phoneHref = `tel:+${environment.contact.whatsappNumber}`;
  protected readonly hostParams = { host: new URL(environment.appUrl).host };

  protected readonly linkClass =
    'inline-flex min-h-11 items-center break-all text-deep-moss underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
}
