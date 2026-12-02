import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { IconName } from '../../consts/workshop-icons.const';
import { WorkshopIcon } from '../workshop-icon/workshop-icon';

interface Pillar {
  readonly key: string;
  readonly icon: IconName;
}

const PILLARS: readonly Pillar[] = [
  { key: 'materials', icon: 'palette' },
  { key: 'guidance', icon: 'spa' },
  { key: 'home', icon: 'directions_car' },
  { key: 'pieces', icon: 'redeem' },
];

@Component({
  selector: 'app-pillars',
  imports: [TranslocoDirective, WorkshopIcon],
  templateUrl: './pillars.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mt-24 block' },
})
export class Pillars {
  readonly pillars = PILLARS;
}
