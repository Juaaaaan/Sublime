export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  /** Variante `swatch`: clase de Tailwind literal que pinta la muestra (decorativa). */
  swatchClass?: string;
  /**
   * Variante `swatch`: subtitulo ya traducido. Las opciones consecutivas con el mismo texto
   * forman un bloque dentro del mismo grupo de radios.
   */
  group?: string;
}
