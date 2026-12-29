import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  IsActiveMatchOptions,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { filter } from 'rxjs';

import { CartService } from '../../../../core/services/cart/cart.service';
import { DESKTOP_NAV_QUERY, LINKS_MENU, LINKS_NAVBAR } from '../../../consts/nav/navbar.const';
import { Badge } from '../../ui/badge/badge';
import { LanguageSwitcher } from '../language-switcher/language-switcher';
import { ThemeToggle } from '../theme-toggle/theme-toggle';

/**
 * Cabecera persistente del sitio (nodo `3:329` del frame `3:2` «WEB Home»).
 *
 * La barra de escritorio, desde `xl`, recorre `LINKS_NAVBAR`; por debajo la sustituye el menu,
 * que recorre `LINKS_MENU` (la misma lista mas las paginas que no caben en la barra). El menu
 * desplegado bloquea el desplazamiento de la pagina, cubre el resto con una capa que consume la
 * pulsacion y se cierra con Esc, al pulsar fuera, al
 * navegar, cuando el foco sale de la cabecera, al alcanzar el ancho de escritorio, al abrir la
 * cesta y al volver a pulsar su control. Ningun texto esta escrito en el marcado, incluidas las
 * etiquetas accesibles de los botones de solo icono.
 */
@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, TranslocoPipe, Badge, LanguageSwitcher, ThemeToggle],
  templateUrl: './navbar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape($event)',
    '(document:pointerdown)': 'onPointerDown($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class NavbarComponent {
  private readonly cart = inject(CartService);
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly menuToggle = viewChild.required<ElementRef<HTMLButtonElement>>('menuToggle');

  public readonly links = LINKS_NAVBAR;
  public readonly menuLinks = LINKS_MENU;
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

  constructor() {
    const destroyRef = inject(DestroyRef);

    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.closeMenu(this.hasFocusInside()));

    // Solo en navegador: en el servidor no hay `matchMedia` ni ancho que vigilar.
    afterNextRender(() => {
      const desktop = this.document.defaultView?.matchMedia(DESKTOP_NAV_QUERY);
      const onChange = (event: MediaQueryListEvent): void => {
        if (event.matches) this.closeMenu();
      };

      desktop?.addEventListener('change', onChange);
      destroyRef.onDestroy(() => desktop?.removeEventListener('change', onChange));
    });

    destroyRef.onDestroy(() => this.closeMenu());
  }

  toggleMenu(): void {
    this.setMenu(!this.menuOpen());
  }

  /** `restoreFocus` cuando el control que tenia el foco va a desaparecer con el menu. */
  closeMenu(restoreFocus = false): void {
    if (!this.menuOpen()) return;

    this.setMenu(false);
    if (restoreFocus) this.menuToggle().nativeElement.focus();
  }

  openCart(): void {
    // Se pliega antes de abrir el panel de la cesta, que trae su propio bloqueo.
    this.closeMenu();
    this.cartClick.emit();
  }

  onEscape(event: Event): void {
    if (!this.menuOpen()) return;

    event.preventDefault();
    this.closeMenu(true);
  }

  onPointerDown(event: Event): void {
    if (!this.host.contains(event.target as Node)) this.closeMenu(this.hasFocusInside());
  }

  /**
   * Cierres que no los provoca un control del menu (la capa, pulsar fuera, Atras): el foco
   * solo vuelve al boton si estaba dentro de la cabecera. Si la visitante ya iba a otro control,
   * no se le quita.
   */
  hasFocusInside(): boolean {
    return this.host.contains(this.document.activeElement);
  }

  /**
   * Sin `relatedTarget` el foco no ha ido a ningun otro control (pulsar un hueco del menu,
   * arrastrar su barra de desplazamiento): eso no es salir de la cabecera.
   */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;

    if (next && !this.host.contains(next)) this.closeMenu();
  }

  /**
   * El bloqueo de desplazamiento va en `<html>` y no en `<body>`, que es del panel de la cesta
   * (`CartDrawerComponent`): con un elemento cada uno, soltar el menu no libera el del panel.
   * Se escribe aqui, en el acto, y solo desde una interaccion: en el servidor nunca se abre.
   */
  private setMenu(open: boolean): void {
    this.menuOpen.set(open);
    this.document.documentElement.style.overflow = open ? 'hidden' : '';
  }
}
