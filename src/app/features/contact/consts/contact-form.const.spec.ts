import {
  CONTACT_MAX_LENGTH,
  EMAIL_PATTERN,
  CONTACT_SUBJECT_KEYS,
  isValidEmail,
} from './contact-form.const';

describe('contact form constants', () => {
  describe('email', () => {
    const cases: [string, boolean][] = [
      ['a@b.co', true],
      ['hola@sublimecraftart.es', true],
      ['  a@b.co  ', true],
      ['a@b', false],
      ['a@b.c', false], // un TLD de una letra no existe
      ['a@b..co', false], // una etiqueta vacia no es una direccion
      ['a@b.co.uk', true],
      ['a b@c.de', false],
      ['@b.co', false],
      ['a@.co', false],
      ['', false],
    ];

    for (const [input, expected] of cases) {
      it(`should ${expected ? 'accept' : 'reject'} "${input}"`, () => {
        expect(isValidEmail(input)).toBe(expected);
      });
    }

    /**
     * El validador corre en cada pulsacion y pegar un muro de puntos congelaba el hilo 4 s con
     * la primera expresion (`[^\s@]+` para el dominio incluia el punto). Se prueba la **expresion**
     * y no `isValidEmail`: el tope de longitud de esa funcion la taparia y el caso no probaria
     * nada de la regex.
     */
    it('should not backtrack on a pasted wall of dots', () => {
      const hostile = [
        'a@' + '.'.repeat(50_000) + ' ',
        'a@b' + '.b'.repeat(25_000) + ' ',
        'a@' + 'b.'.repeat(25_000) + ' ',
      ];

      for (const input of hostile) {
        const start = performance.now();
        EMAIL_PATTERN.test(input);
        expect(performance.now() - start).withContext(`${input.length} caracteres`).toBeLessThan(250);
      }
    });

    it('should refuse an oversized address without even running the pattern', () => {
      const oversized = 'a@' + 'b'.repeat(CONTACT_MAX_LENGTH.email) + '.co';

      expect(EMAIL_PATTERN.test(oversized)).toBeTrue();
      expect(isValidEmail(oversized)).toBeFalse();
    });
  });

  it('should cap the message at 500 characters', () => {
    expect(CONTACT_MAX_LENGTH.message).toBe(500);
  });

  it('should offer a closed, duplicate-free list of subjects', () => {
    expect(new Set(CONTACT_SUBJECT_KEYS).size).toBe(CONTACT_SUBJECT_KEYS.length);
    expect(CONTACT_SUBJECT_KEYS.length).toBeGreaterThan(0);
  });
});
