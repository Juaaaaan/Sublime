import { buildWhatsAppUrl } from '../../../shared/utils/whatsapp/whatsapp-url';
import { composeWorkshopMessage, WorkshopMessageLabels } from './workshop-message';

const LABELS: WorkshopMessageLabels = {
  greeting: 'Hola, quiero reservar un taller',
  workshop: 'Taller',
  mode: 'Modalidad',
  people: 'Personas',
  name: 'Nombre',
  notes: 'Comentarios',
};

describe('composeWorkshopMessage', () => {
  const value = { name: ' Ana ', people: ' 4 ', notes: '' };

  it('should carry the workshop, mode, people and name, trimmed', () => {
    const text = composeWorkshopMessage(value, 'Alambrismo', 'A domicilio', LABELS);
    expect(text).toContain('Taller: Alambrismo');
    expect(text).toContain('Modalidad: A domicilio');
    expect(text).toContain('Personas: 4');
    expect(text).toContain('Nombre: Ana');
  });

  it('should omit the free text line when it is empty or only blanks', () => {
    expect(composeWorkshopMessage(value, 'x', 'y', LABELS)).not.toContain('Comentarios');
    expect(composeWorkshopMessage({ ...value, notes: '  \n ' }, 'x', 'y', LABELS)).not.toContain(
      'Comentarios',
    );
  });

  it('should add the free text in its own block when it is present', () => {
    const text = composeWorkshopMessage({ ...value, notes: ' en mayo ' }, 'x', 'y', LABELS);
    expect(text.endsWith('\n\nComentarios:\nen mayo')).toBeTrue();
  });

  it('should never mention an email', () => {
    expect(composeWorkshopMessage(value, 'x', 'y', LABELS).toLowerCase()).not.toMatch(
      /correo|email|@/,
    );
  });

  it('should survive the URL with &, #, line breaks, accents and an emoji', () => {
    const tricky = { name: 'Ana & Pepe #1', people: '3', notes: 'Línea 1\nLínea 2 ¿sí? 😀' };
    const text = composeWorkshopMessage(tricky, 'Resina & UV', 'En el estudio', LABELS);
    const url = buildWhatsAppUrl('34600000000', text);
    expect(url.startsWith('https://wa.me/34600000000?text=')).toBeTrue();
    expect(decodeURIComponent(url.split('?text=')[1])).toBe(text);
    expect(url.split('?text=')[1]).not.toContain('&');
  });
});
