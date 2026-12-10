import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { LegalPage } from '../../shared/components/legal-page/legal-page';
import { SellerDetails } from '../../shared/components/seller-details/seller-details';
import { LEGAL_DATA, LEGAL_LAST_UPDATED } from '../legal/consts/legal.const';
import { PRIVACY_STORAGE_ITEMS, PRIVACY_THIRD_PARTIES } from './consts/privacy.const';

/**
 * `/politica-de-privacidad` (change `legal-pages`). Solo describe lo que el codigo demuestra.
 * El correo de derechos y la conservacion salen de `LEGAL_DATA` y, mientras no existan, la
 * pagina muestra un marcador de pendiente. El texto **no ha pasado revision legal**.
 */
@Component({
  selector: 'app-privacy',
  imports: [TranslocoPipe, NgTemplateOutlet, LegalPage, SellerDetails],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './privacy.html',
})
export class Privacy {
  protected readonly lastUpdated = LEGAL_LAST_UPDATED;
  protected readonly data = inject(LEGAL_DATA);
  protected readonly storageItems = PRIVACY_STORAGE_ITEMS;
  protected readonly thirdParties = PRIVACY_THIRD_PARTIES;

  protected readonly linkClass =
    'inline-flex min-h-11 items-center break-all text-deep-moss underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
}
