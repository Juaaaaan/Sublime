import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { GUARANTEES } from '../../consts/guarantees.const';

/**
 * Banda de garantias: **seccion 7 del frame WEB** (tabla «7.» de `design.md`). Tres elementos
 * dentro de una tarjeta; cada uno con caja de icono de 48x48 a la izquierda, titulo de 18px y
 * texto de 14px. Iconos SVG en linea, decorativos. Texto pendiente de Ester: ver
 * `guarantees.const.ts`.
 */
@Component({
  selector: 'app-guarantees-band',
  imports: [TranslocoPipe],
  templateUrl: './guarantees-band.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuaranteesBand {
  readonly items = GUARANTEES;
}
