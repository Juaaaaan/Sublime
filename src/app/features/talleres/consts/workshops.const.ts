/** Un taller del catalogo. El texto vive en i18n: aqui solo hay identificadores y claves. */
export interface Workshop {
  /** Estable: es el valor del desplegable del formulario y el `track` del `@for`. */
  readonly id: 'wire' | 'uv-resin' | 'totes';
  /** Prefijo de claves: `workshops.items.<id>.title|description|duration|level|includes|takeaway`. */
  readonly i18nKey: string;
  /** Color del marco: es lo que se ve cuando no hay foto, y mientras la foto carga. */
  readonly mediaClass: string;
  /** Foto propia de ese taller. Sin ella, el marco queda como relleno decorativo. */
  readonly image?: { readonly src: string; readonly altKey: string };
}

/**
 * TODO(D5): precios, fechas y aforo. Cuando Ester los dicte se anaden AQUI (`priceEur`,
 * `sessions`, `capacity`) y una linea en `workshop-card.html`. No se muestran antes: ver el
 * requisito «The page states no unconfirmed fact» del spec.
 */
export const WORKSHOPS: readonly Workshop[] = [
  { id: 'wire', i18nKey: 'workshops.items.wire', mediaClass: 'bg-forest-mist' },
  { id: 'uv-resin', i18nKey: 'workshops.items.uv-resin', mediaClass: 'bg-secondary-container' },
  {
    id: 'totes',
    i18nKey: 'workshops.items.totes',
    mediaClass: 'bg-surface-container-high',
    image: {
      src: 'images/talleres/rc-taller-tote-bags.webp',
      altKey: 'workshops.items.totes.photo_alt',
    },
  },
];
