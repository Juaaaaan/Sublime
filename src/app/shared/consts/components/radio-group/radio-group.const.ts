export type RadioGroupOrientation = 'horizontal' | 'vertical';

/**
 * `list`: filas con circulo. `card`: cada opcion es una tarjeta completa activable.
 * `swatch`: tarjeta compacta con una muestra de color y su nombre.
 */
export type RadioGroupVariant = 'list' | 'card' | 'swatch';

/**
 * Columnas de la variante `card`: `2` siempre dos; `3` una en movil y tres desde `md`;
 * `compact` dos en movil y tres desde `sm`.
 */
export type RadioGroupColumns = 2 | 3 | 'compact';

export const RADIO_GROUP_CARD_COLUMNS: Record<RadioGroupColumns, string> = {
  2: 'grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-3',
  compact: 'grid-cols-2 sm:grid-cols-3',
};

/** Teclas que avanzan a la opcion siguiente, igual que en un grupo de radios nativo. */
export const RADIO_GROUP_NEXT_KEYS: readonly string[] = ['ArrowDown', 'ArrowRight'];
/** Teclas que retroceden a la opcion anterior. */
export const RADIO_GROUP_PREVIOUS_KEYS: readonly string[] = ['ArrowUp', 'ArrowLeft'];
