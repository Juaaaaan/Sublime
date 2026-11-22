/**
 * Una seccion de la navegacion del sitio.
 *
 * El texto no vive aqui: `labelKey` es la clave de Transloco de la etiqueta (decision D-1
 * del change `layout-navbar-footer`). Antes habia un `label` escrito a mano, que dejaba la
 * cabecera en espanol en un sitio bilingue.
 */
export interface NavLink {
  /** Clave de i18n de la etiqueta visible. */
  labelKey: string;

  /** Ruta declarada en `app.routes.ts`. No se enlaza nada que caiga en el comodin. */
  route: string;

  /**
   * `true` marca el enlace como activo solo en su ruta exacta. Lo necesita la portada:
   * con coincidencia por prefijo, `/` sale activa en todas las subpaginas.
   */
  exact?: boolean;
}
