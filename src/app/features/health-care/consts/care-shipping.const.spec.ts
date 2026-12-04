import { SHIPPING_HOURS } from './care-shipping.const';

describe('care shipping data', () => {
  it('should hold the shipping time as numbers', () => {
    expect(SHIPPING_HOURS).toEqual({ min: 24, max: 72 });
  });
});
