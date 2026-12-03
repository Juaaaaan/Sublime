import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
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
    TranslocoPipe,
  ],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutComponent {
  readonly cartOpen = signal(false);

  /** Solo abre: pulsar otra vez mientras el panel se descarga no debe anular la apertura. */
  openCart(): void {
    this.cartOpen.set(true);
  }
}
