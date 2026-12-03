import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { ButtonLinkDirective } from '../ui/button/button-link';

/** Aire que se deja bajo la pagina ademas del alto del aviso: sus dos margenes. */
const GAP_PX = 32;

/**
 * Aviso de lo que paso al pulsar «Anadir a la cesta»: fijo abajo, sin temporizador y fuera de la
 * rejilla, con el paso a `/carrito`. La region viva envuelve solo el texto y existe aunque este
 * vacia. Mientras esta abierto reserva sitio bajo la pagina, para no tapar el ultimo boton ni el
 * pie. Sin texto propio: todo llega traducido.
 */
@Component({
  selector: 'app-cart-notice',
  imports: [ButtonLinkDirective, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'onEscape($event)' },
  templateUrl: './cart-notice.html',
})
export class CartNotice {
  private readonly document = inject(DOCUMENT);
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');

  /** Vacio: no hay aviso. */
  readonly message = input('');
  readonly linkLabel = input.required<string>();
  readonly closeLabel = input.required<string>();

  readonly closed = output<void>();

  /** El control desde el que salio el aviso: ahi vuelve el foco al cerrarlo. */
  private opener: HTMLElement | null = null;

  constructor() {
    effect(() => {
      if (!this.message()) return;
      untracked(() => this.rememberOpener());
    });

    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const box = this.box().nativeElement;
      const observer = new ResizeObserver(() => this.reserve(this.message() ? box : null));
      observer.observe(box);
      destroyRef.onDestroy(() => {
        observer.disconnect();
        this.reserve(null);
      });
    });
  }

  dismiss(): void {
    const hadFocus = this.holdsFocus();
    this.closed.emit();
    if (hadFocus && this.opener?.isConnected) this.opener.focus();
  }

  onEscape(event: Event): void {
    // Otro (el panel de la cesta) ya se ocupo de esta pulsacion.
    if (!this.message() || event.defaultPrevented) return;
    event.preventDefault();
    this.dismiss();
  }

  private holdsFocus(): boolean {
    return this.box().nativeElement.contains(this.document.activeElement);
  }

  private rememberOpener(): void {
    const active = this.document.activeElement as HTMLElement | null;
    if (active && !active.closest?.('app-cart-notice')) this.opener = active;
  }

  private reserve(box: HTMLElement | null): void {
    const space = box ? `${box.offsetHeight + GAP_PX}px` : '';
    this.document.body.style.paddingBottom = space;
    // Para que lo que recibe el foco no quede detras del aviso (SC 2.4.11).
    this.document.documentElement.style.scrollPaddingBottom = space;
  }
}
