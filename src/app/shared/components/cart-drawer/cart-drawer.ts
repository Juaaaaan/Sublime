import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  linkedSignal,
  model,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { CartService } from '../../../core/services/cart/cart.service';
import { LangDetectorService } from '../../../core/services/transloco/lang-detector.service';
import { formatEuro, roundToCents } from '../../consts/shipping/shipping.const';
import { CartItem } from '../../models/cart/cart.model';
import { ButtonLinkDirective } from '../ui/button/button-link';
import { ModalDialog } from './modal-dialog';

/** Duracion de la transicion de `duration-300`, mas un margen para que acabe antes de desmontar. */
const SLIDE_MS = 320;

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
})
export class CartDrawerComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly lang = inject(LangDetectorService).activeLang;
  readonly cartService = inject(CartService);

  readonly isOpen = model(false);

  /** Ultimo cambio hecho en el panel, para su region viva: fuera del dialogo todo esta inerte. */
  readonly announcement = signal<{ key: string; params: Record<string, string | number> } | null>(
    null,
  );

  /** Con movimiento reducido el panel entra y sale sin deslizarse. Solo se lee en navegador. */
  protected readonly reducedMotion =
    isPlatformBrowser(this.platformId) &&
    this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches === true;

  /**
   * El panel sigue montado mientras sale deslizandose: `isOpen` pasa a falso al cerrar, y
   * `mounted` espera lo que dura la transicion (o nada, con movimiento reducido).
   */
  protected readonly mounted = linkedSignal<boolean, boolean>({
    source: this.isOpen,
    computation: (open, previous) => open || (previous?.value ?? false),
  });

  private lastDialog: HTMLDialogElement | null = null;

  private readonly lifecycle = isPlatformBrowser(this.platformId)
    ? effect((onCleanup) => {
        const open = this.isOpen();
        this.document.body.style.overflow = open ? 'hidden' : '';
        if (open) {
          // Reabrir durante la salida: el dialogo sigue montado pero ya cerrado.
          const dialog = untracked(() => this.lastDialog);
          if (dialog && !dialog.open) dialog.showModal();
        } else if (untracked(() => this.mounted())) {
          const timer = setTimeout(
            () => {
              this.lastDialog = null;
              this.mounted.set(false);
            },
            this.reducedMotion ? 0 : SLIDE_MS,
          );
          onCleanup(() => clearTimeout(timer));
        }
      })
    : null;

  close(dialog: HTMLDialogElement): void {
    // Cerrar antes de quitarlo del DOM es lo que devuelve el foco a quien lo abrio.
    dialog.close();
    this.lastDialog = dialog;
    this.announcement.set(null);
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
    if (item.quantity < item.max) this.setQuantity(item, item.quantity + 1);
  }

  /** En uno no hace nada: solo «Retirar» borra la linea. */
  decrement(item: CartItem): void {
    if (item.quantity > 1) this.setQuantity(item, item.quantity - 1);
  }

  remove(item: CartItem, fallback: HTMLElement): void {
    // El control pulsado va a desaparecer: el foco pasa antes al boton de cerrar.
    fallback.focus();
    const { id, name } = item.product;
    this.cartService.removeItem(id);
    this.announcement.set({ key: 'cartPage.announce.removed', params: { name } });
  }

  private setQuantity(item: CartItem, quantity: number): void {
    const { id, name } = item.product;
    this.cartService.updateQuantity(id, quantity);
    this.announcement.set({ key: 'cartPage.announce.quantity', params: { name, count: quantity } });
  }
}
