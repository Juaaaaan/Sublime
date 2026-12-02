import { NavLink } from '../../models/nav/nav.model';

/**
 * Enlaces de la columna «Colecciones & Servicios» del pie (nodo `3:285`).
 *
 * Misma regla que `LINKS_NAVBAR` (decision D-1 del change `layout-navbar-footer`): el
 * texto no vive aqui, sino en `labelKey`, y **solo entran secciones con pagina**. Del nodo
 * quedan fuera solo Joyeria, que llega con el change 5 (`/talleres` y `/tote-bags` ya tienen pagina):
 * enlazarlas hoy seria mandar a la portada por el comodin de `app.routes.ts`. `/personaliza`
 * y `/tote-bags` ya tienen pagina (changes `customize-piece` y `tote-bags-page`) y entran tras `stock`.
 */
export const LINKS_FOOTER: NavLink[] = [
  { labelKey: 'footer.links.collections', route: '/colecciones' },
  { labelKey: 'footer.links.care', route: '/cuidados' },
  { labelKey: 'footer.links.workshops', route: '/talleres' },
  { labelKey: 'footer.links.stock', route: '/stock' },
  { labelKey: 'footer.links.customize', route: '/personaliza' },
  { labelKey: 'footer.links.totes', route: '/tote-bags' },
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
  handle: '@sublimecraftart',
  url: 'https://www.instagram.com/sublimecraftart/',
} as const;
