import {
  FREE_SHIPPING_FROM_EUR,
  HAND_DELIVERY_TOWNS,
  SHIPPING_FEE_EUR,
  formatEuro,
  formatEuroRule,
  roundToCents,
} from './shipping.const';

describe('shipping data', () => {
  const normalize = (value: string) => value.replace(/\s/g, ' ');

  it('should hold the shipping figures as numbers', () => {
    expect(SHIPPING_FEE_EUR).toBe(3.99);
    expect(FREE_SHIPPING_FROM_EUR).toBe(45);
  });

  // Fija a proposito la lista confirmada: publicar otro municipio pasa por cambiar este test.
  it('should name the four confirmed hand delivery towns', () => {
    expect(HAND_DELIVERY_TOWNS).toEqual([
      'Perales de Tajuña',
      'Tielmes',
      'Morata de Tajuña',
      'Arganda del Rey',
    ]);
  });

  it('should round the leftovers of floating point sums to cents', () => {
    expect(roundToCents(0.1 + 0.2)).toBe(0.3);
    expect(roundToCents(45 - 44.99)).toBe(0.01);
  });

  describe('formatEuro', () => {
    it('should write the fee with the Spanish separator and trailing symbol', () => {
      expect(normalize(formatEuro(3.99, 'es'))).toBe('3,99 €');
    });

    it('should write the fee with the English separator and leading symbol', () => {
      expect(formatEuro(3.99, 'en')).toBe('€3.99');
    });

    it('should keep two decimals on a whole amount', () => {
      expect(normalize(formatEuro(45, 'es'))).toBe('45,00 €');
      expect(formatEuro(45, 'en')).toBe('€45.00');
    });
  });

  describe('formatEuroRule', () => {
    it('should drop the decimals of a round rule figure only', () => {
      expect(normalize(formatEuroRule(45, 'es'))).toBe('45 €');
      expect(formatEuroRule(45, 'en')).toBe('€45');
      expect(formatEuroRule(3.99, 'en')).toBe('€3.99');
    });
  });
});
