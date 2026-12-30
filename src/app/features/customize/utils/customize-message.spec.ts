import { buildWhatsAppUrl } from '../../../shared/utils/whatsapp/whatsapp-url';
import { CUSTOMIZE_MAX_LENGTH, CUSTOMIZE_NAME_MAX_LENGTH } from '../consts/customize-form.const';
import {
  composeCustomizeMessage,
  CustomizeChoices,
  CustomizeFormValue,
  CustomizeMessageLabels,
} from './customize-message';

const LABELS: CustomizeMessageLabels = {
  greeting: 'Hola',
  category: 'Categoría',
  piece: 'Pieza',
  model: 'Modelo',
  finish: 'Fornitura',
  colour: 'Color',
  name: 'Nombre',
  phone: 'Teléfono',
  idea: 'Idea',
};

const CHOICES: CustomizeChoices = {
  category: 'Joyería',
  piece: 'Pendientes',
  model: '',
  finish: 'Dorada',
  colour: 'Verde pálido (Pale Green)',
};

const VALUE: CustomizeFormValue = { name: 'Ana', phone: '', idea: '' };

function decodeText(url: string): string {
  return decodeURIComponent(url.slice(url.indexOf('?text=') + '?text='.length));
}

describe('composeCustomizeMessage', () => {
  it('should write every choice on its own line, with the name', () => {
    expect(composeCustomizeMessage(VALUE, CHOICES, LABELS)).toBe(
      'Hola\n\nCategoría: Joyería\nPieza: Pendientes\nFornitura: Dorada\n' +
        'Color: Verde pálido (Pale Green)\n\nNombre: Ana',
    );
  });

  it('should write the model under the piece only when there is one', () => {
    const text = composeCustomizeMessage(VALUE, { ...CHOICES, model: 'Astral' }, LABELS);

    expect(text).toContain('Pieza: Pendientes\nModelo: Astral\n');
    expect(composeCustomizeMessage(VALUE, CHOICES, LABELS)).not.toContain('Modelo');
  });

  it('should add the phone and the idea only when they are written, trimmed', () => {
    const text = composeCustomizeMessage(
      { name: '  Ana ', phone: ' 612345678 ', idea: '   flores  ' },
      CHOICES,
      LABELS,
    );

    expect(text).toContain('Nombre: Ana\nTeléfono: 612345678\n\nIdea:\nflores');
    expect(text.endsWith('flores')).toBeTrue();
  });

  it('should leave no empty phone or idea line when they are only blanks', () => {
    const text = composeCustomizeMessage(
      { name: 'Ana', phone: '  ', idea: ' \n ' },
      CHOICES,
      LABELS,
    );

    expect(text).not.toContain('Teléfono');
    expect(text).not.toContain('Idea');
    expect(text.endsWith('Nombre: Ana')).toBeTrue();
  });

  it('should round-trip every awkward idea through the WhatsApp URL unchanged', () => {
    const ideas = [
      'Un colgante & un anillo',
      'Pieza #2 con inicial',
      'Algo más sutil: línea uno\nlínea dos',
      'Con flores secas ✨ 🌿 y oro',
    ];

    for (const idea of ideas) {
      const text = composeCustomizeMessage({ ...VALUE, idea }, CHOICES, LABELS);
      const decoded = decodeText(buildWhatsAppUrl('34600000000', text));

      expect(decoded).withContext(idea).toBe(text);
      expect(decoded).withContext(idea).toContain(idea);
    }
  });

  it('should build the whole link with every field at its maximum, within 8000 characters', () => {
    // Tres bytes en UTF-8 (nueve caracteres codificados): el peor caso por unidad de longitud.
    const value: CustomizeFormValue = {
      name: '€'.repeat(CUSTOMIZE_NAME_MAX_LENGTH),
      phone: '+123456789012345',
      idea: '€'.repeat(CUSTOMIZE_MAX_LENGTH),
    };
    const text = composeCustomizeMessage(value, CHOICES, LABELS);
    const url = buildWhatsAppUrl('34600000000', text);

    expect(decodeText(url)).toBe(text);
    expect(url.length).toBeLessThan(8000);
  });
});
