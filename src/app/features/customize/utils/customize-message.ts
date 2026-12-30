export interface CustomizeFormValue {
  name: string;
  /** Ya normalizado. Vacio: la linea no se escribe. */
  phone: string;
  /** Vacia: el bloque no se escribe. */
  idea: string;
}

/** Elecciones ya traducidas: nunca las claves internas. */
export interface CustomizeChoices {
  category: string;
  piece: string;
  /** Vacio en las piezas sin modelos: la linea no se escribe. */
  model: string;
  finish: string;
  colour: string;
}

/** Etiquetas ya traducidas con las que se escribe el borrador. */
export interface CustomizeMessageLabels {
  greeting: string;
  category: string;
  piece: string;
  model: string;
  finish: string;
  colour: string;
  name: string;
  phone: string;
  idea: string;
}

/** Saludo, el encargo, quien lo pide y, si la hay, la idea en su propio bloque. */
export function composeCustomizeMessage(
  value: CustomizeFormValue,
  choices: CustomizeChoices,
  labels: CustomizeMessageLabels,
): string {
  const phone = value.phone.trim();
  const idea = value.idea.trim();

  return [
    labels.greeting,
    '',
    `${labels.category}: ${choices.category}`,
    `${labels.piece}: ${choices.piece}`,
    ...(choices.model ? [`${labels.model}: ${choices.model}`] : []),
    `${labels.finish}: ${choices.finish}`,
    `${labels.colour}: ${choices.colour}`,
    '',
    `${labels.name}: ${value.name.trim()}`,
    ...(phone ? [`${labels.phone}: ${phone}`] : []),
    ...(idea ? ['', `${labels.idea}:`, idea] : []),
  ].join('\n');
}
