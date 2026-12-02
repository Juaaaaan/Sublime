import { NavLink } from '../../models/nav/nav.model';

/**
 * Unica lista de secciones de la navegacion (decisiones D-1 y D-2 del change
 * `layout-navbar-footer`). La plantilla la recorre para escritorio y para el panel
 * pequeno, de modo que anadir una seccion sea una linea aqui mas dos de i18n.
 *
 * Solo entran secciones **con pagina**: enlazar una que no la tenga seria mandar a la portada
 * por el comodin de `app.routes.ts`. `/personaliza`
 * (change `customize-piece`) va tras `stock` y `/tote-bags` (change `tote-bags-page`, contenido de
 * marcador hasta D6) detras de ella, antes de contacto.
 *
 * `/talleres` (change `workshops-page`) y `/joyeria` (change `jewelry-page`) tienen pagina pero
 * **viven solo en el pie** (`LINKS_FOOTER`) hasta el change 15, que revisa la cabecera: la hamburguesa se mantiene hasta
 * `xl:` y con siete o mas enlaces el logo se parte en dos lineas.
 */
export const LINKS_NAVBAR: NavLink[] = [
  { labelKey: 'nav.home', route: '/', exact: true },
  { labelKey: 'nav.collections', route: '/colecciones' },
  { labelKey: 'nav.care', route: '/cuidados' },
  { labelKey: 'nav.stock', route: '/stock' },
  { labelKey: 'nav.customize', route: '/personaliza' },
  { labelKey: 'nav.totes', route: '/tote-bags' },
  { labelKey: 'nav.contact', route: '/contacto' },
];
