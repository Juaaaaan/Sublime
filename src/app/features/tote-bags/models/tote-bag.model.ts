/** Etiquetas de insignia posibles. El texto vive en i18n (`totes.badges.*`). */
export type ToteBagBadge = 'dtf' | 'bestSeller' | 'special';

/** Foto de una tote bag. Cuando exista, va por `NgOptimizedImage`. */
export interface ToteBagImage {
  readonly src: string;
  readonly width: number;
  readonly height: number;
}

/**
 * Forma de una tote bag. Imita a `Product` (id, nombre, descripcion, precio numerico) para
 * que pasar a la tabla `products` (change 4) sea cambiar de donde vienen los datos, no
 * como se pintan.
 */
export interface ToteBag {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  /** Euros, con decimales. El formato («13,95 €») lo pone la tarjeta. */
  readonly price: number;
  readonly badge?: ToteBagBadge;
  readonly image?: ToteBagImage;
}
