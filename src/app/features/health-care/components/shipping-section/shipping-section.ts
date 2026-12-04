import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { careKey } from '../../consts/care-lines.const';
import {
  FREE_SHIPPING_FROM_EUR,
  HAND_DELIVERY_TOWNS,
  SHIPPING_FEE_EUR,
  formatEuro,
  formatEuroRule,
} from '../../../../shared/consts/shipping/shipping.const';
import { SHIPPING_HOURS } from '../../consts/care-shipping.const';
import { CareIcon } from '../care-icon/care-icon';
import { CarePill } from '../care-pill/care-pill';

/**
 * Seccion oscura de envio y empaquetado (D-4 y D-6 de `care-times-update`): dos tarjetas y la
 * fila de devoluciones. Su unico control es el enlace de esa fila a la politica publicada
 * (`policy-returns-page`); «Descargar Guia en PDF», que traia el frame, no se implementa.
 *
 * Los importes salen de un numero y del formato del idioma activo; los municipios de la
 * entrega en mano, del mismo dato que usa el carrito. Sin municipios, la tarjeta no nombra
 * ninguno.
 */
@Component({
  selector: 'app-shipping-section',
  imports: [RouterLink, TranslocoPipe, CareIcon, CarePill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './shipping-section.html',
})
export class ShippingSection {
  /** Municipios de la entrega en mano. Por defecto, los confirmados por la tienda. */
  readonly towns = input<readonly string[]>(HAND_DELIVERY_TOWNS);

  private readonly transloco = inject(TranslocoService);
  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  protected readonly hours = SHIPPING_HOURS;
  protected readonly rateParams = computed(() => ({
    fee: formatEuro(SHIPPING_FEE_EUR, this.lang()),
    threshold: formatEuroRule(FREE_SHIPPING_FROM_EUR, this.lang()),
  }));
  protected readonly townList = computed(() =>
    new Intl.ListFormat(this.lang(), { style: 'long', type: 'conjunction' }).format(this.towns()),
  );

  protected key(...segments: string[]): string {
    return careKey('shipping', ...segments);
  }
}
