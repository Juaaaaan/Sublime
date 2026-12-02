import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { careKey } from '../../consts/care-lines.const';
import {
  FREE_SHIPPING_FROM_EUR,
  HAND_DELIVERY_TOWNS,
  SHIPPING_FEE_EUR,
  SHIPPING_HOURS,
  formatEuro,
} from '../../consts/care-shipping.const';
import { CareIcon } from '../care-icon/care-icon';
import { CarePill } from '../care-pill/care-pill';

/**
 * Seccion oscura de envio y empaquetado (D-4 y D-6 de `care-times-update`): dos tarjetas y la
 * fila de devoluciones. **Sin controles**: el frame traia «Ver Politicas Completas» y
 * «Descargar Guia en PDF» y ninguno se implementa.
 *
 * Los importes salen de un numero y del formato del idioma activo; los municipios de la
 * entrega en mano, de un dato que hoy esta vacio (P-4): solo se pintan si hay alguno.
 */
@Component({
  selector: 'app-shipping-section',
  imports: [TranslocoPipe, CareIcon, CarePill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './shipping-section.html',
})
export class ShippingSection {
  /** Municipios de la entrega en mano. Por defecto, el dato de `consts/` (vacio). */
  readonly towns = input<readonly string[]>(HAND_DELIVERY_TOWNS);

  private readonly transloco = inject(TranslocoService);
  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  protected readonly hours = SHIPPING_HOURS;
  protected readonly rateParams = computed(() => ({
    fee: formatEuro(SHIPPING_FEE_EUR, this.lang()),
    threshold: formatEuro(FREE_SHIPPING_FROM_EUR, this.lang()),
  }));
  protected readonly townList = computed(() =>
    new Intl.ListFormat(this.lang(), { style: 'long', type: 'conjunction' }).format(this.towns()),
  );

  protected key(...segments: string[]): string {
    return careKey('shipping', ...segments);
  }
}
