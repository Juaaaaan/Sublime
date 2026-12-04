import { TestBed } from '@angular/core/testing';

import { SELLER_DATA, SELLER_DATA_PENDING } from './seller.const';

describe('seller data', () => {
  it('should hold the six items, all of them still unfilled', () => {
    expect(SELLER_DATA_PENDING).toEqual({
      legalName: null,
      taxId: null,
      address: null,
      returnsEmail: null,
      returnShippingPaidBy: null,
      damageNotice: null,
    });
  });

  it('should provide that data by default through the token', () => {
    expect(TestBed.inject(SELLER_DATA)).toBe(SELLER_DATA_PENDING);
  });
});
