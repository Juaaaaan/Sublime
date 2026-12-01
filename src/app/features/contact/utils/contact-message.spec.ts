import { buildWhatsAppUrl, composeContactMessage, ContactMessageLabels } from './contact-message';

const LABELS: ContactMessageLabels = {
  greeting: 'Hola',
  name: 'Nombre',
  email: 'Correo',
  phone: 'Teléfono',
  subject: 'Asunto',
  message: 'Mensaje',
};

const NUMBER = '34600000000';

function decodeText(url: string): string {
  return decodeURIComponent(url.slice(url.indexOf('?text=') + '?text='.length));
}

describe('contact message', () => {
  const value = {
    name: ' Ana Pérez ',
    email: 'ana@example.com',
    phone: '612 345 678',
    subject: 'custom' as const,
    message: 'Quiero un colgante & un anillo #2\nsegunda línea ✨ 🌿',
  };

  it('should include the five data and the translated subject label', () => {
    const text = composeContactMessage(value, 'Pieza personalizada', LABELS);

    expect(text).toContain('Nombre: Ana Pérez');
    expect(text).toContain('Correo: ana@example.com');
    expect(text).toContain('Teléfono: 612 345 678');
    expect(text).toContain('Asunto: Pieza personalizada');
    expect(text).toContain(value.message);
    expect(text).not.toContain('custom');
  });

  it('should start with the number it was given, never one of its own', () => {
    expect(buildWhatsAppUrl(NUMBER, 'x').startsWith(`https://wa.me/${NUMBER}?text=`)).toBeTrue();
    expect(buildWhatsAppUrl('15551234567', 'x').startsWith('https://wa.me/15551234567?text=')).toBeTrue();
  });

  it('should decode back to the original text with &, #, newlines, accents and emojis', () => {
    const text = composeContactMessage(value, 'Pieza personalizada', LABELS);
    const url = buildWhatsAppUrl(NUMBER, text);

    expect(decodeText(url)).toBe(text);
  });

  it('should not leak raw reserved characters into the query', () => {
    const url = buildWhatsAppUrl(NUMBER, 'a&b#c\nd');
    const query = url.slice(url.indexOf('?text=') + '?text='.length);

    expect(query).not.toMatch(/[&#\n ]/);
    expect(query).toBe('a%26b%23c%0Ad');
  });
});
