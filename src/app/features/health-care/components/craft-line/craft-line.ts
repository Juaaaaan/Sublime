import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { CareLine, careKey } from '../../consts/care-lines.const';
import { CareIcon } from '../care-icon/care-icon';
import { CarePill } from '../care-pill/care-pill';

/**
 * Tarjeta de una linea de producto: a la izquierda que es y cuanto tarda en fabricarse, a la
 * derecha cuatro consejos de cuidado y uno final (D-3 de `care-times-update`). Una sola
 * plantilla para las tres lineas; lo que cambia es el dato.
 */
@Component({
  selector: 'app-craft-line',
  imports: [TranslocoPipe, CareIcon, CarePill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './craft-line.html',
})
export class CraftLine {
  readonly line = input.required<CareLine>();

  protected readonly timeLabelKey = careKey('lines', 'time_label');
  protected readonly unitKey = careKey('lines', 'unit');
  protected readonly maxNoteKey = careKey('lines', 'max_note');
  protected readonly tipLabelKey = careKey('lines', 'tip_label');

  protected key(...segments: string[]): string {
    return careKey('lines', this.line().id, ...segments);
  }
}
