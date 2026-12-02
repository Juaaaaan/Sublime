import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { WorkshopIcon } from '../workshop-icon/workshop-icon';

/** Claves de las preguntas: `workshops.faq.<clave>.question|answer`. La primera nace abierta. */
const QUESTIONS = ['experience', 'home', 'gift'] as const;

@Component({
  selector: 'app-faq',
  imports: [TranslocoDirective, WorkshopIcon],
  templateUrl: './faq.html',
  styleUrl: './faq.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mx-auto mt-margin-safe block max-w-3xl' },
})
export class Faq {
  readonly questions = QUESTIONS;
}
