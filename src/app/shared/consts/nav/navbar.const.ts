import { NavLink } from '../../models/nav/nav.model';

/**
 * Unica lista de secciones de la navegacion (decisiones D-1 y D-2 del change
 * `layout-navbar-footer`). La plantilla la recorre para escritorio y para el panel
 * pequeno, de modo que anadir una seccion sea una linea aqui mas dos de i18n.
 *
 * Solo entran secciones **con pagina**: Joyeria y Talleres llegan con los changes 5 y 12.
 * Hasta entonces, enlazarlas seria mandar a la portada por el comodin de `app.routes.ts`.
 * `/tote-bags` (change `tote-bags-page`, contenido de marcador hasta D6) y `/personaliza`
 * (change `customize-piece`) ya tienen pagina: `/personaliza` va tras `stock` y `/tote-bags`
 * detras de ella, antes de contacto.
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
