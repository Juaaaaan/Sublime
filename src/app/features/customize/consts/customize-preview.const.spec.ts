import { CUSTOMIZE_COLOUR_FAMILIES } from './customize-options.const';
import { customizePreviewImage } from './customize-preview.const';

describe('customizePreviewImage', () => {
  it('devuelve la foto del pigmento en pendientes y colgantes dorados', () => {
    expect(customizePreviewImage('earrings', 'gold', 'deepBlue')).toBe(
      'images/personaliza/pendants-gold/deepBlue.webp',
    );
    expect(customizePreviewImage('pendants', 'gold', 'deepBlue')).toBe(
      'images/personaliza/pendants-gold/deepBlue.webp',
    );
  });

  it('deja la foto de siempre en transparente y en el resto de combinaciones', () => {
    expect(customizePreviewImage('pendants', 'gold', 'transparent')).toBeNull();
    expect(customizePreviewImage('pendants', 'silver', 'deepBlue')).toBeNull();
    expect(customizePreviewImage('earrings', 'silver', 'deepBlue')).toBeNull();
    expect(customizePreviewImage('choker', 'gold', 'deepBlue')).toBeNull();
  });

  it('tiene un archivo servido para cada pigmento', async () => {
    const colours = CUSTOMIZE_COLOUR_FAMILIES.flatMap((family) => [...family.colours]);

    for (const { key } of colours) {
      const url = customizePreviewImage('pendants', 'gold', key)!;
      const response = await fetch(`/${url}`);

      expect(response.ok).withContext(url).toBeTrue();
    }
  });
});
