import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CARE_ICONS, CareIconId } from '../../consts/care-icons.const';

/**
 * Icono decorativo de la pagina de cuidados: trazos en linea de `CARE_ICONS`, oculto a las
 * tecnologias de asistencia y sin `<title>`. Siempre va junto a un texto que dice lo mismo,
 * asi que nunca es el unico portador del significado.
 */
@Component({
  selector: 'app-care-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0' },
  template: `
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      [attr.width]="size()"
      [attr.height]="size()"
    >
      @for (d of paths(); track d) {
        <path [attr.d]="d" />
      }
    </svg>
  `,
})
export class CareIcon {
  readonly icon = input.required<CareIconId>();
  /** Lado en px (24 en los valores, 18 en los consejos, 20 en devoluciones). */
  readonly size = input(24);

  protected readonly paths = computed<readonly string[]>(() => CARE_ICONS[this.icon()]);
}
