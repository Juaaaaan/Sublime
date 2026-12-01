export type RadioGroupOrientation = 'horizontal' | 'vertical';

/** `list`: filas con circulo. `card`: cada opcion es una tarjeta completa activable. */
export type RadioGroupVariant = 'list' | 'card';

/** Teclas que avanzan a la opcion siguiente, igual que en un grupo de radios nativo. */
export const RADIO_GROUP_NEXT_KEYS: readonly string[] = ['ArrowDown', 'ArrowRight'];
/** Teclas que retroceden a la opcion anterior. */
export const RADIO_GROUP_PREVIOUS_KEYS: readonly string[] = ['ArrowUp', 'ArrowLeft'];
