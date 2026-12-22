import { NavLink } from '../../models/nav/nav.model';

/**
 * Enlaces de la columna «Colecciones & Servicios» del pie (nodo `3:285`).
 *
 * Misma regla que `LINKS_NAVBAR` (decision D-1 del change `layout-navbar-footer`): el
 * texto no vive aqui, sino en `labelKey`, y **solo entran secciones con pagina**; enlazar una
 * que no la tenga seria mandar a la portada por el comodin de `app.routes.ts`. Del nodo
 * entran todas las secciones con pagina: `/personaliza` y `/tote-bags` (changes
 * `customize-piece` y `tote-bags-page`) tras `stock`, y `/joyeria` (change `jewelry-page`) al
 * final; joyeria y talleres estan tambien en el menu desplegable, no en la barra. La politica de
 * envios y devoluciones (change `policy-returns-page`) vive solo aqui.
 */
export const LINKS_FOOTER: NavLink[] = [
  { labelKey: 'footer.links.collections', route: '/colecciones' },
  { labelKey: 'footer.links.care', route: '/cuidados' },
  { labelKey: 'footer.links.workshops', route: '/talleres' },
  { labelKey: 'footer.links.stock', route: '/stock' },
  { labelKey: 'footer.links.customize', route: '/personaliza' },
  { labelKey: 'footer.links.totes', route: '/tote-bags' },
  { labelKey: 'footer.links.jewelry', route: '/joyeria' },
  { labelKey: 'footer.links.returns', route: '/envios-y-devoluciones' },
];

/**
 * Fila legal de la parte inferior del pie (change `legal-pages`): aviso legal, politica de
 * privacidad y terminos y condiciones, en ese orden. Solo vive en el pie: ni la cabecera ni el
 * menu movil los enlazan.
 */
export const LINKS_LEGAL: NavLink[] = [
  { labelKey: 'footer.links.legalNotice', route: '/aviso-legal' },
  { labelKey: 'footer.links.privacy', route: '/politica-de-privacidad' },
  { labelKey: 'footer.links.terms', route: '/terminos-y-condiciones' },
];

/** Enlace de contacto de la columna «Conexion», la unica seccion del nodo con pagina. */
export const LINK_FOOTER_CONTACT: NavLink = {
  labelKey: 'footer.links.contact',
  route: '/contacto',
};

/**
 * Cuenta de Instagram del estudio. El identificador es dato de marca, no texto de
 * interfaz: se declara una vez aqui y la etiqueta accesible lo recibe como parametro,
 * para no repetirlo en el marcado ni en los ficheros de idioma.
 */
export const INSTAGRAM_SUBLIME = {
  handle: '@sublime.craftart',
  url: 'https://www.instagram.com/sublime.craftart/',
} as const;
