import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

/** Rasgos de la cabecera; el texto vive en `workshops.hero.traits.<clave>`. */
const HERO_TRAITS = ['materials', 'groups', 'experience'] as const;

@Component({
  selector: 'app-talleres',
  imports: [TranslocoDirective],
  templateUrl: './talleres.html',
  styleUrl: './talleres.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Talleres {
  readonly heroTraits = HERO_TRAITS;
}
