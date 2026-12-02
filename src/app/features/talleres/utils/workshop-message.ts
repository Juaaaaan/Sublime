/** Lo que la persona escribio. El taller y la modalidad llegan ya traducidos. */
export interface WorkshopMessageValue {
  name: string;
  people: string;
  notes: string;
}

/** Etiquetas ya traducidas con las que se escribe el borrador. */
export interface WorkshopMessageLabels {
  greeting: string;
  workshop: string;
  mode: string;
  people: string;
  name: string;
  notes: string;
}

/**
 * Compone el borrador: un saludo y una linea por dato. El texto libre va en su propio bloque
 * y **se omite si esta vacio**. No lleva correo (O-1) ni el numero de WhatsApp: ese lo pone
 * quien construye la URL.
 */
export function composeWorkshopMessage(
  value: WorkshopMessageValue,
  workshopLabel: string,
  modeLabel: string,
  labels: WorkshopMessageLabels,
): string {
  const lines = [
    labels.greeting,
    '',
    `${labels.workshop}: ${workshopLabel}`,
    `${labels.mode}: ${modeLabel}`,
    `${labels.people}: ${value.people.trim()}`,
    `${labels.name}: ${value.name.trim()}`,
  ];
  const notes = value.notes.trim();
  if (notes !== '') lines.push('', `${labels.notes}:`, notes);
  return lines.join('\n');
}
