import { buildWhatsAppUrl } from '../../../shared/utils/whatsapp/whatsapp-url';
import { composePieceMessage, PieceMessageLabels } from './piece-message';

const LABELS: PieceMessageLabels = {
  greeting: 'Hola, me interesa una pieza de la web.',
  piece: 'Pieza',
  category: 'Categoría',
  price: 'Precio',
};

function decodeText(url: string): string {
  return decodeURIComponent(url.slice(url.indexOf('?text=') + '?text='.length));
}

describe('composePieceMessage', () => {
  it('should put the greeting, name, category and price on their own lines', () => {
    const text = composePieceMessage(LABELS, {
      name: 'Prueba',
      categoryLabel: 'Pendientes',
      priceLabel: '12,00 €',
    });

    expect(text.split('\n')).toEqual([
      LABELS.greeting,
      '',
      'Pieza: Prueba',
      'Categoría: Pendientes',
      'Precio: 12,00 €',
    ]);
  });

  it('should leave out the category line when the piece has none', () => {
    const text = composePieceMessage(LABELS, {
      name: 'Prueba',
      categoryLabel: '',
      priceLabel: '12,00 €',
    });

    expect(text.split('\n')).toEqual([LABELS.greeting, '', 'Pieza: Prueba', 'Precio: 12,00 €']);
    expect(text).not.toContain('Categoría');
  });

  it('should round-trip awkward names through the WhatsApp URL unchanged', () => {
    const names = ['Aro & luna', 'Pieza #2', 'Línea uno\nlínea dos', 'Con flores ✨ y oro'];

    for (const name of names) {
      const text = composePieceMessage(LABELS, {
        name,
        categoryLabel: 'Ear cuff',
        priceLabel: '1.234,50 €',
      });
      const decoded = decodeText(buildWhatsAppUrl('34600000000', text));

      expect(decoded).withContext(name).toBe(text);
      expect(decoded).withContext(name).toContain(name);
    }
  });
});
