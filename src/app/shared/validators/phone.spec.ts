import { FormControl } from '@angular/forms';

import { isValidPhone, normalizePhone, phoneValidator } from './phone';

describe('phone', () => {
  const cases: [string, boolean][] = [
    ['612 345 678', true],
    ['+34 612 345 678', true],
    ['612-345-678', true],
    ['(612) 345.678', true],
    ['+441234567890', true],
    ['0034 612 345 678', true],
    ['612\u00a0345\u00a0678', true],
    ['612/345/678', false],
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

  it('should leave an empty field to the required validator and flag a wrong number', () => {
    expect(phoneValidator(new FormControl(''))).toBeNull();
    expect(phoneValidator(new FormControl('612 345 678'))).toBeNull();
    expect(phoneValidator(new FormControl('123'))).toEqual({ phone: true });
  });
});
