import {
  FREE_SHIPPING_FROM_EUR,
  HAND_DELIVERY_TOWNS,
  SHIPPING_FEE_EUR,
  SHIPPING_HOURS,
  formatEuro,
} from './care-shipping.const';

describe('care shipping data', () => {
  it('should hold the shipping figures as numbers', () => {
    expect(SHIPPING_HOURS).toEqual({ min: 24, max: 72 });
    expect(SHIPPING_FEE_EUR).toBe(3.99);
    expect(FREE_SHIPPING_FROM_EUR).toBe(45);
  });

  // Fija a proposito la decision P-4: si alguien rellena la lista, este test tiene que
  // cambiar a la vez, y ese cambio es la revision de que Ester dio los municipios.
  it('should name no hand delivery town until the client confirms them', () => {
    expect(HAND_DELIVERY_TOWNS).toEqual([]);
  });

  describe('formatEuro', () => {
    const normalize = (value: string) => value.replace(/\s/g, ' ');

    it('should write the fee with the Spanish separator and trailing symbol', () => {
      expect(normalize(formatEuro(3.99, 'es'))).toBe('3,99 €');
    });

    it('should write the fee with the English separator and leading symbol', () => {
      expect(formatEuro(3.99, 'en')).toBe('€3.99');
    });

    it('should drop the decimals of a whole amount', () => {
      expect(normalize(formatEuro(45, 'es'))).toBe('45 €');
      expect(formatEuro(45, 'en')).toBe('€45');
    });
  });
});
