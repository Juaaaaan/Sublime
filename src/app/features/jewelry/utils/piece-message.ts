/** Etiquetas ya traducidas con las que se escribe el mensaje de pedido. */
export interface PieceMessageLabels {
  greeting: string;
  piece: string;
  category: string;
  price: string;
}

/** La pieza tal como se le cuenta a la clienta: categoria y precio ya formateados. */
export interface PieceMessageData {
  name: string;
  categoryLabel: string;
  priceLabel: string;
}

/**
 * Compone el mensaje de «Pedir por WhatsApp»: un saludo y una linea por dato (pieza,
 * categoria, precio), unidos por saltos de linea. Sin categoria no se escribe su linea. Pura: sin `window` ni red; la URL se arma
 * aparte con `buildWhatsAppUrl`.
 */
export function composePieceMessage(labels: PieceMessageLabels, piece: PieceMessageData): string {
  return [
    labels.greeting,
    '',
    `${labels.piece}: ${piece.name}`,
    ...(piece.categoryLabel ? [`${labels.category}: ${piece.categoryLabel}`] : []),
    `${labels.price}: ${piece.priceLabel}`,
  ].join('\n');
}
