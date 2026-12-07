import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { SELLER_DATA } from '../../../features/returns/consts/seller.const';

/**
 * Razon social, NIF y direccion de quien vende, leidos de `SELLER_DATA`. Un dato sin rellenar
 * se pinta como «Pendiente de rellenar». El correo no va aqui: cada pagina decide el suyo.
 */
@Component({
  selector: 'app-seller-details',
  imports: [TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <dl class="space-y-sm break-words text-body-md">
      @for (item of identity; track item.id) {
        <div>
          <dt class="text-label-sm font-semibold uppercase tracking-label text-deep-moss">
            {{ 'legal.seller.' + item.id | transloco }}
          </dt>
          <dd class="mt-xs text-on-surface-variant">
            @if (item.value) {
              {{ item.value }}
            } @else {
              <span data-pending class="italic">{{ 'legal.common.pending' | transloco }}</span>
            }
          </dd>
        </div>
      }
    </dl>
  `,
})
export class SellerDetails {
  private readonly seller = inject(SELLER_DATA);

  protected readonly identity = [
    { id: 'legal_name', value: this.seller.legalName },
    { id: 'tax_id', value: this.seller.taxId },
    { id: 'address', value: this.seller.address },
  ] as const;
}
