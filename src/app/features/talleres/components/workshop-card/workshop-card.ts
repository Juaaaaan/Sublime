import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { ButtonComponent } from '../../../../shared/components/ui/button/button';
import { Workshop } from '../../consts/workshops.const';
import { WorkshopIcon } from '../workshop-icon/workshop-icon';

@Component({
  selector: 'app-workshop-card',
  imports: [NgOptimizedImage, TranslocoDirective, ButtonComponent, WorkshopIcon],
  templateUrl: './workshop-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class WorkshopCard {
  readonly workshop = input.required<Workshop>();

  /** Emite el id del taller; la pagina preselecciona el formulario. */
  readonly reserve = output<Workshop['id']>();
}
