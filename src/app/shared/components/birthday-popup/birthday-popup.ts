import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { PromotionsService } from '../../../core/services/promotions/promotions.service';
import { BIRTHDAY_COUPON } from '../../consts/promotions/promotions.const';
import { ModalDialog } from '../cart-drawer/modal-dialog';
import { PromoCode } from '../promo-code/promo-code';
import { ButtonLinkDirective } from '../ui/button/button-link';
import { ButtonComponent } from '../ui/button/button';

/**
 * Pop-up del cumpleanos, sobre un `<dialog>` nativo: el resto queda inerte y al cerrar el foco
 * vuelve a donde estaba. No toca `overflow` en `<html>` ni en `<body>`, que son de los bloqueos
 * del menu y del panel de la cesta: el suyo es una regla CSS que dura lo que el dialogo.
 */
@Component({
  selector: 'app-birthday-popup',
  imports: [
    ButtonComponent,
    ButtonLinkDirective,
    ModalDialog,
    PromoCode,
    RouterLink,
    TranslocoPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './birthday-popup.html',
  styleUrl: './birthday-popup.scss',
})
export class BirthdayPopup {
  private readonly promotions = inject(PromotionsService);

  protected readonly coupon = BIRTHDAY_COUPON;

  /** La visitante lo ha cerrado: quien lo monta no debe volver a hacerlo. */
  readonly dismissed = output<void>();

  protected close(dialog: HTMLDialogElement): void {
    // Cerrar antes de quitarlo del DOM es lo que devuelve el foco.
    dialog.close();
    this.dismissed.emit();
  }

  /** Escape: se cierra por aqui para que el estado y el dialogo no se separen. */
  protected onEscape(event: Event, dialog: HTMLDialogElement): void {
    event.preventDefault();
    this.close(dialog);
  }

  /** Un clic en el fondo llega con el propio `<dialog>` como destino: el contenido lo cubre. */
  protected onClick(event: Event, dialog: HTMLDialogElement): void {
    if (event.target === dialog) this.close(dialog);
  }

  protected applyInCart(dialog: HTMLDialogElement): void {
    this.promotions.apply(this.coupon.code);
    this.close(dialog);
  }
}
