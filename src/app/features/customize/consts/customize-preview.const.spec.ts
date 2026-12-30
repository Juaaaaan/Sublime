import { CUSTOMIZE_COLOUR_FAMILIES } from './customize-options.const';
import { CUSTOMIZE_MODELS, customizePreviewImage } from './customize-preview.const';

describe('customizePreviewImage', () => {
  it('devuelve la foto del pigmento en pendientes dorados', () => {
    expect(customizePreviewImage('earrings', 'gold', 'deepBlue')).toBe(
      'images/personaliza/earrings-gold/deepBlue.webp',
    );
  });

  it('deja la foto de siempre en transparente y en el resto de combinaciones', () => {
    expect(customizePreviewImage('earrings', 'gold', 'transparent')).toBeNull();
    expect(customizePreviewImage('pendants', 'gold', 'deepBlue')).toBeNull();
    expect(customizePreviewImage('pendants', 'silver', 'deepBlue')).toBeNull();
    expect(customizePreviewImage('choker', 'gold', 'deepBlue')).toBeNull();
  });

  it('usa foto propia en plata, tambien en transparente', () => {
    expect(customizePreviewImage('earrings', 'silver', 'transparent')).toBe(
      'images/personaliza/earrings-silver/transparent.webp',
    );
  });

  it('tiene un archivo servido para cada pigmento', async () => {
    const colours = CUSTOMIZE_COLOUR_FAMILIES.flatMap((family) => [...family.colours]);

    for (const { key } of colours) {
      for (const finish of ['gold', 'silver'] as const) {
        const url = customizePreviewImage('earrings', finish, key)!;
        const response = await fetch(`/${url}`);

        expect(response.ok).withContext(url).toBeTrue();
      }
    }
  });
});

describe('CUSTOMIZE_MODELS', () => {
  it('tiene los tres chokers y el earcuff, cada uno con su archivo servido', async () => {
    expect(CUSTOMIZE_MODELS.choker!.map((m) => m.name)).toEqual(['Astral', 'Caramelo', 'Ámbar']);
    expect(CUSTOMIZE_MODELS.earcuff!.map((m) => m.name)).toEqual(['Nyx']);

    for (const { src } of Object.values(CUSTOMIZE_MODELS).flat()) {
      expect((await fetch(`/${src}`)).ok)
        .withContext(src)
        .toBeTrue();
    }
  });
});
