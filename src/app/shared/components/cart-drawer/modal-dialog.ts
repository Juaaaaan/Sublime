import { afterNextRender, Directive, ElementRef, inject } from '@angular/core';

/**
 * Abre como modal el `<dialog>` en cuanto esta en el documento. Es una directiva, y no una
 * consulta de vista con un efecto en el panel, porque el panel va en el paquete inicial y esas
 * dos piezas del nucleo pesaban casi 2 kB. `afterNextRender` no se ejecuta en el servidor.
 */
@Directive({ selector: 'dialog[appModalDialog]' })
export class ModalDialog {
  constructor() {
    const dialog = inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;
    afterNextRender(() => dialog.showModal());
  }
}
