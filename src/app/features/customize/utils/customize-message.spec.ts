import { buildWhatsAppUrl } from '../../../shared/utils/whatsapp/whatsapp-url';
import { composeCustomizeMessage, CustomizeMessageLabels } from './customize-message';

const LABELS: CustomizeMessageLabels = {
  greeting: 'Hola',
  category: 'Categoría',
  description: 'Descripción',
};

function decodeText(url: string): string {
  return decodeURIComponent(url.slice(url.indexOf('?text=') + '?text='.length));
}

describe('composeCustomizeMessage', () => {
  const descriptions = [
    'Un colgante & un anillo',
    'Pieza #2 con inicial',
    'Algo más sutil: línea uno\nlínea dos',
    'Con flores secas ✨ 🌿 y oro',
  ];

  it('should round-trip every awkward description through the WhatsApp URL unchanged', () => {
    for (const description of descriptions) {
      const text = composeCustomizeMessage({ category: 'totes', description }, 'Tote bags', LABELS);
      const decoded = decodeText(buildWhatsAppUrl('34600000000', text));

      expect(decoded).withContext(description).toBe(text);
      expect(decoded).withContext(description).toContain(description);
    }
  });

  it('should write the translated category label, never the internal key', () => {
    const text = composeCustomizeMessage(
      { category: 'jewellery', description: 'x' },
      'Joyería',
      LABELS,
    );

    expect(text).toContain('Categoría: Joyería');
    expect(text).not.toContain('jewellery');
  });

  it('should trim the description', () => {
    const text = composeCustomizeMessage(
      { category: 'totes', description: '   hola   ' },
      'Tote bags',
      LABELS,
    );

    expect(text.endsWith('Descripción:\nhola')).toBeTrue();
  });
});
