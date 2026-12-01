import { Directive, inject, TemplateRef } from '@angular/core';

/**
 * Marca la plantilla de icono que `app-radio-group variant="card"` pinta sobre la etiqueta de
 * cada opcion; recibe la `RadioOption` como `$implicit`. El primitivo no conoce el dominio:
 * los iconos los dibuja quien lo usa.
 */
@Directive({
  selector: 'ng-template[appRadioCardIcon]',
})
export class RadioCardIcon {
  readonly template = inject(TemplateRef);
}
