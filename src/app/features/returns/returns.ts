import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { ButtonLinkDirective } from '../../shared/components/ui/button/button-link';
import { Callout } from '../../shared/components/ui/callout/callout';
import {
  FREE_SHIPPING_FROM_EUR,
  HAND_DELIVERY_TOWNS,
  SHIPPING_FEE_EUR,
  formatEuro,
  formatEuroRule,
} from '../../shared/consts/shipping/shipping.const';
import { SELLER_DATA } from './consts/seller.const';

/**
 * `/envios-y-devoluciones` (change `policy-returns-page`): quien vende, envios, desistimiento,
 * piezas personalizadas y danos con la garantia legal. Pagina de texto.
 *
 * El texto legal parte del RDL 1/2007 y **no ha pasado revision legal**. La pagina no promete
 * plazos de entrega, reparacion, reposicion, seguimiento ni materiales de embalaje.
 */
@Component({
  selector: 'app-returns',
  imports: [TranslocoPipe, RouterLink, ButtonLinkDirective, Callout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './returns.html',
})
export class Returns {
  protected readonly seller = inject(SELLER_DATA);

  private readonly transloco = inject(TranslocoService);
  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  /** Los tres datos de texto de la lista; el correo va aparte porque es un enlace. */
  protected readonly identity = [
    { id: 'legal_name', value: this.seller.legalName },
    { id: 'tax_id', value: this.seller.taxId },
    { id: 'address', value: this.seller.address },
  ];

  protected readonly formFields = [
    'addressee',
    'statement',
    'dates',
    'name',
    'address',
    'date',
    'signature',
  ];

  protected readonly rateParams = computed(() => ({
    fee: formatEuro(SHIPPING_FEE_EUR, this.lang()),
    threshold: formatEuroRule(FREE_SHIPPING_FROM_EUR, this.lang()),
  }));

  protected readonly townParams = computed(() => ({
    towns: new Intl.ListFormat(this.lang(), { style: 'long', type: 'conjunction' }).format(
      HAND_DELIVERY_TOWNS,
    ),
  }));

  /** «48 horas» / «48 hours», o `null` mientras el plazo no exista. */
  protected readonly damageNotice = computed(() => {
    const notice = this.seller.damageNotice;
    if (!notice) return null;

    return new Intl.NumberFormat(this.lang(), {
      style: 'unit',
      unit: notice.unit === 'hours' ? 'hour' : 'day',
      unitDisplay: 'long',
    }).format(notice.amount);
  });
}
