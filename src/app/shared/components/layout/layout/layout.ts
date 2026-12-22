import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { filter, map } from 'rxjs';

import { PromotionsService } from '../../../../core/services/promotions/promotions.service';
import { BirthdayBar } from '../../birthday-bar/birthday-bar';
import { BirthdayPopup } from '../../birthday-popup/birthday-popup';
import { NavbarComponent } from '../navbar/navbar';
import { FooterComponent } from '../footer/footer';
import { CartDrawerComponent } from '../../cart-drawer/cart-drawer';

@Component({
  selector: 'app-layout',
  imports: [
    RouterLink,
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    CartDrawerComponent,
    BirthdayBar,
    BirthdayPopup,
    TranslocoPipe,
  ],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutComponent {
  private readonly router = inject(Router);
  private readonly navbar = viewChild(NavbarComponent);

  readonly cartOpen = signal(false);
  protected readonly isBirthday = inject(PromotionsService).isBirthday;
  /** En memoria: el pop-up no vuelve en la misma visita, y una recarga lo vuelve a ensenar. */
  protected readonly popupDismissed = signal(false);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** En la cesta, o con el panel o el menu abiertos, no interrumpe. */
  protected readonly showPopup = computed(
    () =>
      this.isBirthday() &&
      !this.popupDismissed() &&
      !this.url().startsWith('/carrito') &&
      !this.cartOpen() &&
      !this.navbar()?.menuOpen(),
  );

  /** Solo abre: pulsar otra vez mientras el panel se descarga no debe anular la apertura. */
  openCart(): void {
    this.cartOpen.set(true);
  }
}
