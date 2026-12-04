import { ShippingService } from './shipping.service';

describe('ShippingService', () => {
  let service: ShippingService;

  beforeEach(() => {
    service = new ShippingService();
  });

  it('should offer mainland shipping and hand delivery with their prices', () => {
    expect(service.options.map(({ method, price }) => [method, price])).toEqual([
      ['mainland', 3.99],
      ['hand', 0],
    ]);
  });

  it('should charge nothing for hand delivery whatever the subtotal', () => {
    expect(service.calculateCost('hand', 10)).toBe(0);
    expect(service.calculateCost('hand', 100)).toBe(0);
  });

  it('should charge the mainland fee one cent below the threshold', () => {
    expect(service.calculateCost('mainland', 44.99)).toBe(3.99);
    expect(service.remainingForFreeShipping(44.99)).toBe(0.01);
  });

  it('should ship for free from the threshold', () => {
    expect(service.calculateCost('mainland', 45)).toBe(0);
    expect(service.calculateCost('mainland', 120)).toBe(0);
    expect(service.remainingForFreeShipping(45)).toBe(0);
    expect(service.remainingForFreeShipping(120)).toBe(0);
  });

  it('should not charge shipping over a floating point leftover', () => {
    expect(service.calculateCost('mainland', 44.999999999999)).toBe(0);
  });

  it('should say how much is missing for free shipping', () => {
    expect(service.remainingForFreeShipping(20.5)).toBe(24.5);
  });
});
