import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { CareHighlights } from './components/care-highlights/care-highlights';
import { CarePill } from './components/care-pill/care-pill';
import { CraftLine } from './components/craft-line/craft-line';
import { ShippingSection } from './components/shipping-section/shipping-section';
import { CARE_LINES, careKey } from './consts/care-lines.const';

/**
 * `/cuidados`: cuanto tarda cada linea de producto, como se cuida y como y cuando llega el
 * pedido (change `care-times-update`). Pagina de lectura: su unico control es el enlace a la
 * politica de envios y devoluciones.
 *
 * El layout ya reserva los 80px de la cabecera (`pt-header`), asi que la pagina solo deja 48px
 * de aire (`pt-lg`) donde el frame, con cabecera fija, ponia 128 (D-7).
 */
@Component({
  selector: 'app-health-care',
  imports: [TranslocoPipe, CarePill, CareHighlights, CraftLine, ShippingSection],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './health-care.html',
  styleUrl: './health-care.scss',
})
export class HealthCare {
  protected readonly lines = CARE_LINES;
  protected readonly eyebrowKey = careKey('hero', 'eyebrow');
  protected readonly titleKey = careKey('hero', 'title');
  protected readonly introKey = careKey('hero', 'intro');
  protected readonly leadTimesKey = careKey('hero', 'lead_times');
}
