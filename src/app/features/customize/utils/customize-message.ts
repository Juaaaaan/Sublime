export interface CustomizeFormValue {
  category: string;
  description: string;
}

/** Etiquetas ya traducidas con las que se escribe el borrador. */
export interface CustomizeMessageLabels {
  greeting: string;
  category: string;
  description: string;
}

/**
 * Compone el borrador: un saludo, la linea de la categoria y la descripcion en su propio bloque.
 * `categoryLabel` es la etiqueta traducida, no la clave interna.
 */
export function composeCustomizeMessage(
  value: CustomizeFormValue,
  categoryLabel: string,
  labels: CustomizeMessageLabels,
): string {
  return [
    labels.greeting,
    '',
    `${labels.category}: ${categoryLabel}`,
    '',
    `${labels.description}:`,
    value.description.trim(),
  ].join('\n');
}
