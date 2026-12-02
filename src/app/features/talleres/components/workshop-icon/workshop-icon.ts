import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconName, WORKSHOP_ICONS } from '../../consts/workshop-icons.const';

/**
 * Icono decorativo de la pagina de talleres. Va siempre oculto a las tecnologias de asistencia:
 * el texto que lo acompana ya lo dice todo. El tamano lo pone quien lo usa, con `class="size-5"`
 * en la etiqueta, y el color con `text-*` (el trazo es `currentColor`).
 */
@Component({
  selector: 'app-workshop-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0' },
  template: `
    <svg
      class="size-full"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path [attr.d]="path()" />
    </svg>
  `,
})
export class WorkshopIcon {
  readonly name = input.required<IconName>();

  protected readonly path = computed(() => WORKSHOP_ICONS[this.name()]);
}
