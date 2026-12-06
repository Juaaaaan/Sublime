import { NavLink } from '../../models/nav/nav.model';

/**
 * Secciones de la barra de escritorio (decisiones D-1 y D-2 del change `layout-navbar-footer`).
 * Anadir una seccion es una linea aqui mas dos de i18n; el menu la hereda.
 *
 * Solo entran secciones **con pagina**: enlazar una que no la tenga seria mandar a la portada
 * por el comodin de `app.routes.ts`. `/personaliza`
 * (change `customize-piece`) va tras `stock` y `/tote-bags` (change `tote-bags-page`, contenido de
 * marcador hasta D6) detras de ella, antes de contacto.
 *
 * La barra se queda en estas siete: con mas no caben en una linea a 1280px. `/joyeria` y
 * `/talleres` solo entran en el menu (`LINKS_MENU`) y en el pie.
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

/** Secciones del menu desplegable: las de la barra, con joyeria y talleres antes de contacto. */
export const LINKS_MENU: NavLink[] = LINKS_NAVBAR.flatMap((link) =>
  link.route === '/contacto'
    ? [
        { labelKey: 'nav.jewelry', route: '/joyeria' },
        { labelKey: 'nav.workshops', route: '/talleres' },
        link,
      ]
    : [link],
);

/** Ancho desde el que hay barra de escritorio: el mismo punto de corte que `xl` (1280px). */
export const DESKTOP_NAV_QUERY = '(min-width: 80rem)';
