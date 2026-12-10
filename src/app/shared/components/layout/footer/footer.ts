import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

import {
  INSTAGRAM_SUBLIME,
  LINK_FOOTER_CONTACT,
  LINKS_FOOTER,
  LINKS_LEGAL,
} from '../../../consts/nav/footer.const';

/**
 * Pie del sitio (nodo `3:285` del frame `3:2` «WEB Home»).
 *
 * Los enlaces salen de `LINKS_FOOTER`, no del marcado, igual que en la cabecera
 * (decision D-1 del change `layout-navbar-footer`), y ningun texto visible esta escrito
 * aqui: todo llega por Transloco salvo el nombre de la marca y el identificador de
 * Instagram, que son datos de marca y no se traducen.
 */
@Component({
  selector: 'app-footer',
  imports: [RouterLink, RouterLinkActive, TranslocoPipe],
  templateUrl: './footer.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  public readonly links = LINKS_FOOTER;
  public readonly legalLinks = LINKS_LEGAL;
  public readonly contact = LINK_FOOTER_CONTACT;
  public readonly instagram = INSTAGRAM_SUBLIME;

  /** Id del titulo de cada columna, para que su `nav` pueda nombrarse con el. */
  public readonly collectionsTitleId = 'footer-collections-title';
  public readonly connectionTitleId = 'footer-connection-title';
  public readonly legalLabelKey = 'footer.sections.legal';

  /**
   * Año del copyright, calculado al construir el componente y no escrito a mano como el
   * «© 2024» del nodo.
   *
   * Se deja sin reactividad a proposito: las rutas se prerenderizan, asi que el HTML
   * servido lleva el año del build y es el primer renderizado del cliente —que crea una
   * instancia nueva— el que escribe el año en curso. Convertirlo en señal no cambiaria
   * eso: haria falta un temporizador para cruzar la medianoche del 31 de diciembre con la
   * pagina abierta, y un reloj vivo en el pie no vale ese coste.
   */
  public readonly year = new Date().getFullYear();
}
