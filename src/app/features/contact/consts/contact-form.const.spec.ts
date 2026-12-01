import {
  CONTACT_MAX_LENGTH,
  CONTACT_SUBJECT_KEYS,
  isValidEmail,
  isValidPhone,
  normalizePhone,
} from './contact-form.const';

describe('contact form constants', () => {
  describe('phone', () => {
    const cases: [string, boolean][] = [
      ['612 345 678', true],
      ['+34 612 345 678', true],
      ['612-345-678', true],
      ['(612) 345.678', true],
      ['+441234567890', true],
      ['abc', false],
      ['1234', false],
      ['612 345 67a', false],
      ['12345678', false],
      ['+1234567890123456', false],
      ['', false],
      ['34+612345678', false],
    ];

    for (const [input, expected] of cases) {
      it(`should ${expected ? 'accept' : 'reject'} "${input}"`, () => {
        expect(isValidPhone(input)).toBe(expected);
      });
    }

    it('should strip separators but keep the plus sign', () => {
      expect(normalizePhone('+34 (612) 345-678.9')).toBe('+346123456789');
    });
  });

  describe('email', () => {
    const cases: [string, boolean][] = [
      ['a@b.co', true],
      ['hola@sublimecraftart.es', true],
      ['  a@b.co  ', true],
      ['a@b', false],
      ['a@b.c', false], // un TLD de una letra no existe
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
  });

  it('should cap the message at 500 characters', () => {
    expect(CONTACT_MAX_LENGTH.message).toBe(500);
  });

  it('should offer a closed, duplicate-free list of subjects', () => {
    expect(new Set(CONTACT_SUBJECT_KEYS).size).toBe(CONTACT_SUBJECT_KEYS.length);
    expect(CONTACT_SUBJECT_KEYS.length).toBeGreaterThan(0);
  });
});
