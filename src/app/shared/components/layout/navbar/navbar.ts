import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import { CartService } from '../../../../core/services/cart/cart.service';
import { LINKS_NAVBAR } from '../../../consts/nav/navbar.const';
import { Badge } from '../../ui/badge/badge';
import { LanguageSwitcher } from '../language-switcher/language-switcher';

/**
 * Cabecera persistente del sitio (nodo `3:329` del frame `3:2` «WEB Home»).
 *
 * Las secciones salen de `LINKS_NAVBAR`, que es la unica lista: la plantilla la recorre
 * para escritorio y para el panel pequeno (decisiones D-1 y D-2 del change
 * `layout-navbar-footer`). Ningun texto esta escrito en el marcado, incluidas las
 * etiquetas accesibles de los botones de solo icono.
 */
@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, TranslocoPipe, Badge, LanguageSwitcher],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  private readonly cart = inject(CartService);

  public readonly links = LINKS_NAVBAR;
  public menuOpen = signal(false);
  public cartClick = output<void>();

  /** Id del panel pequeno, para que el boton pueda declarar `aria-controls`. */
  public readonly menuPanelId = 'navbar-mobile-menu';

  /**
   * Piezas en el carrito. `CartService.itemCount` existia desde siempre y no lo consumia
   * nadie: el icono de la cabecera no decia cuanto llevabas.
   */
  public readonly cartCount = this.cart.itemCount;

  /**
   * La cuenta va dentro de la etiqueta accesible del boton del carrito (decision D-3):
   * un badge con «2» suelto se lee como un numero sin contexto. Se elige la clave por
   * numero porque el singular y el plural no son la misma frase en ninguno de los dos
   * idiomas, y el proyecto no carga el plugin de pluralizacion de Transloco.
   */
  public readonly cartLabelKey = computed(() => {
    const count = this.cartCount();

    if (count === 0) {
      return 'nav.cart.empty';
    }

    return count === 1 ? 'nav.cart.one' : 'nav.cart.many';
  });

  /** La etiqueta del control del menu cambia con su estado, no solo el icono. */
  public readonly menuLabelKey = computed(() =>
    this.menuOpen() ? 'nav.menu.close' : 'nav.menu.open',
  );

  /**
   * Opciones de coincidencia del enlace activo, como objetos estables: crearlos en la
   * plantilla daria una referencia nueva en cada deteccion de cambios.
   */
  protected readonly exactMatch: { exact: boolean } | IsActiveMatchOptions = { exact: true };
  protected readonly prefixMatch: { exact: boolean } | IsActiveMatchOptions = { exact: false };

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }
}
