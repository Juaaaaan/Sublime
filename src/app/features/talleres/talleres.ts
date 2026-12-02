import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { Faq } from './components/faq/faq';
import { HomeBand } from './components/home-band/home-band';
import { Pillars } from './components/pillars/pillars';
import { WorkshopCard } from './components/workshop-card/workshop-card';
import { WORKSHOPS } from './consts/workshops.const';

/** Rasgos de la cabecera; el texto vive en `workshops.hero.traits.<clave>`. */
const HERO_TRAITS = ['materials', 'groups', 'experience'] as const;

@Component({
  selector: 'app-talleres',
  imports: [TranslocoDirective, HomeBand, WorkshopCard, Pillars, Faq],
  templateUrl: './talleres.html',
  styleUrl: './talleres.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Talleres {
  readonly heroTraits = HERO_TRAITS;
  readonly workshops = WORKSHOPS;
}
