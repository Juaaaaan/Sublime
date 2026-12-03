import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  model,
  PLATFORM_ID,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { CartService } from '../../../core/services/cart/cart.service';
import { LangDetectorService } from '../../../core/services/transloco/lang-detector.service';
import { slideDrawer } from '../../animations/slide-drawer.animation';
import { formatEuro, roundToCents } from '../../consts/shipping/shipping.const';
import { CartItem } from '../../models/cart/cart.model';
import { ButtonLinkDirective } from '../ui/button/button-link';
import { ModalDialog } from './modal-dialog';

/**
 * Panel lateral: resumen de la cesta. La entrega y el pedido viven en `/carrito`.
 *
 * Es un `<dialog>` nativo abierto con `showModal()`: el navegador deja el resto de la pagina
 * inerte, mueve el foco dentro y, al cerrar, lo devuelve al control que lo abrio.
 */
@Component({
  selector: 'app-cart-drawer',
  imports: [ButtonLinkDirective, ModalDialog, RouterLink, TranslocoPipe],
  templateUrl: './cart-drawer.html',
  styleUrl: './cart-drawer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [slideDrawer],
})
export class CartDrawerComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly lang = inject(LangDetectorService).activeLang;
  readonly cartService = inject(CartService);

  readonly isOpen = model(false);

  private readonly scrollLock = isPlatformBrowser(this.platformId)
    ? effect(() => {
        this.document.body.style.overflow = this.isOpen() ? 'hidden' : '';
      })
    : null;

  close(dialog: HTMLDialogElement): void {
    // Cerrar antes de quitarlo del DOM es lo que devuelve el foco a quien lo abrio.
    dialog.close();
    this.isOpen.set(false);
  }

  /** Escape: se cierra por aqui para que el estado y el dialogo no se separen. */
  onEscape(event: Event, dialog: HTMLDialogElement): void {
    event.preventDefault();
    this.close(dialog);
  }

  /** Un clic en el fondo llega con el propio `<dialog>` como destino: el panel lo cubre entero. */
  onClick(event: Event, dialog: HTMLDialogElement): void {
    if (event.target === dialog) this.close(dialog);
  }

  money(value: number): string {
    return formatEuro(value, this.lang());
  }

  amount(item: CartItem): string {
    return this.money(roundToCents(item.product.price * item.quantity));
  }

  increment(item: CartItem): void {
    if (item.quantity < item.max) {
      this.cartService.updateQuantity(item.product.id, item.quantity + 1);
    }
  }

  decrement(item: CartItem, fallback: HTMLElement): void {
    if (item.quantity <= 1) {
      this.remove(item.product.id, fallback);
    } else {
      this.cartService.updateQuantity(item.product.id, item.quantity - 1);
    }
  }

  remove(productId: string, fallback: HTMLElement): void {
    // El control pulsado va a desaparecer: el foco pasa antes al boton de cerrar.
    fallback.focus();
    this.cartService.removeItem(productId);
  }
}
