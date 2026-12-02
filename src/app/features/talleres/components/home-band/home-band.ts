import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { ButtonComponent } from '../../../../shared/components/ui/button/button';
import { IconName } from '../../consts/workshop-icons.const';
import { WorkshopIcon } from '../workshop-icon/workshop-icon';

interface HomeFeature {
  readonly key: string;
  readonly icon: IconName;
}

const FEATURES: readonly HomeFeature[] = [
  { key: 'material', icon: 'local_shipping' },
  { key: 'groups', icon: 'group' },
  { key: 'advice', icon: 'favorite' },
];

@Component({
  selector: 'app-home-band',
  imports: [TranslocoDirective, ButtonComponent, WorkshopIcon],
  templateUrl: './home-band.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mt-margin-safe block' },
})
export class HomeBand {
  readonly features = FEATURES;

  /** La persona quiere una propuesta a domicilio: la pagina preselecciona el formulario. */
  readonly proposal = output<void>();
}
