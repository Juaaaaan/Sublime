import { computed, Directive, input } from '@angular/core';

import {
  buttonClasses,
  ButtonSize,
  ButtonVariant,
} from '../../../consts/components/button/button.const';

/**
 * El aspecto de `app-button` sobre un ancla de verdad: para navegar hace falta `href` (se abre
 * en otra pestana, se copia el enlace) y `app-button` solo renderiza `<button>`. Funciona con
 * `href` y con `routerLink`, y no toca `target` ni `rel`.
 *
 * `[class]` en `host` es seguro con hidratacion porque solo depende de entradas estaticas. Las
 * clases propias de cada sitio (`class`, `[class.x]`) se suman a estas; no deben repetir una
 * propiedad que la variante o el tamano ya fijan, porque las desempataria el orden de la hoja.
 */
@Directive({
  selector: 'a[appButton]',
  host: { '[class]': 'classes()' },
})
export class ButtonLinkDirective {
  variant = input<ButtonVariant>('primary');
  size = input<ButtonSize>('md');
  fullWidth = input<boolean>(false);

  readonly classes = computed(() => buttonClasses(this.variant(), this.size(), this.fullWidth()));
}
