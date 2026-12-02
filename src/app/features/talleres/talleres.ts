import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { WorkshopBooking } from './components/booking/booking';
import { Faq } from './components/faq/faq';
import { HomeBand } from './components/home-band/home-band';
import { Pillars } from './components/pillars/pillars';
import { WorkshopIcon } from './components/workshop-icon/workshop-icon';
import { WorkshopCard } from './components/workshop-card/workshop-card';
import { CUSTOM_WORKSHOP_KEY } from './consts/workshop-form.const';
import { Workshop, WORKSHOPS } from './consts/workshops.const';

/** Rasgos de la cabecera; el texto vive en `workshops.hero.traits.<clave>`. */
const HERO_TRAITS = ['materials', 'groups', 'experience'] as const;

@Component({
  selector: 'app-talleres',
  imports: [TranslocoDirective, HomeBand, WorkshopCard, Pillars, WorkshopBooking, Faq, WorkshopIcon],
  templateUrl: './talleres.html',
  styleUrl: './talleres.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Talleres {
  readonly heroTraits = HERO_TRAITS;
  readonly workshops = WORKSHOPS;

  private readonly booking = viewChild.required(WorkshopBooking);

  /** El boton de una tarjeta preselecciona su taller en el formulario. */
  reserve(id: Workshop['id']): void {
    this.booking().preselect({ workshop: id });
  }

  /** El boton de la banda pide una propuesta a domicilio: experiencia personalizada. */
  askProposal(): void {
    this.booking().preselect({ workshop: CUSTOM_WORKSHOP_KEY, mode: 'home' });
  }
}
