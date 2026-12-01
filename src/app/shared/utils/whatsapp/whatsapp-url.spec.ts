import { buildWhatsAppUrl } from './whatsapp-url';

const NUMBER = '34600000000';

function decodeText(url: string): string {
  return decodeURIComponent(url.slice(url.indexOf('?text=') + '?text='.length));
}

describe('buildWhatsAppUrl', () => {
  it('should start with the number it was given, never one of its own', () => {
    expect(buildWhatsAppUrl(NUMBER, 'x').startsWith(`https://wa.me/${NUMBER}?text=`)).toBeTrue();
    expect(
      buildWhatsAppUrl('15551234567', 'x').startsWith('https://wa.me/15551234567?text='),
    ).toBeTrue();
  });

  it('should decode back to the original text with &, #, newlines, accents and emojis', () => {
    const text = 'Quiero un colgante & un anillo #2\nsegunda línea ✨ 🌿';

    expect(decodeText(buildWhatsAppUrl(NUMBER, text))).toBe(text);
  });

  it('should not leak raw reserved characters into the query', () => {
    const url = buildWhatsAppUrl(NUMBER, 'a&b#c\nd');
    const query = url.slice(url.indexOf('?text=') + '?text='.length);

    expect(query).not.toMatch(/[&#\n ]/);
    expect(query).toBe('a%26b%23c%0Ad');
  });
});
