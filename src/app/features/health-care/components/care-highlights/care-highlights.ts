import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { CARE_HIGHLIGHTS } from '../../consts/care-highlights.const';
import { careKey } from '../../consts/care-lines.const';
import { CareIcon } from '../care-icon/care-icon';

/** Banda de tres valores de `/cuidados` (D-2 de `care-times-update`). */
@Component({
  selector: 'app-care-highlights',
  imports: [TranslocoPipe, CareIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './care-highlights.html',
})
export class CareHighlights {
  protected readonly items = CARE_HIGHLIGHTS;
  protected readonly titleKey = careKey('highlights', 'title');

  protected key(id: string, field: 'title' | 'text'): string {
    return careKey('highlights', id, field);
  }
}
