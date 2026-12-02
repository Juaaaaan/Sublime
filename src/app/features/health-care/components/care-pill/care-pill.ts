import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CARE_PILL_CLASSES, CarePillVariant } from '../../consts/care-pill.const';

/**
 * Etiqueta redondeada de la pagina de cuidados, en tres variantes. Sin texto propio: el
 * contenido llega por `<ng-content>`, ya traducido. La propia etiqueta del host es la pildora,
 * asi que los margenes que le da la pagina se aplican de verdad (un `inline-flex` dentro de un
 * bloque de texto anadiria la altura del interlineado).
 */
@Component({
  selector: 'app-care-pill',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
  template: `<ng-content />`,
})
export class CarePill {
  readonly variant = input.required<CarePillVariant>();

  protected readonly classes = computed(() => CARE_PILL_CLASSES[this.variant()]);
}
