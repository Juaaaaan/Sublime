import { TestBed } from '@angular/core/testing';

import { LEGAL_DATA, LEGAL_DATA_PENDING, LEGAL_LAST_UPDATED, LegalData } from './legal.const';

describe('legal data', () => {
  it('should hold both items, still unfilled', () => {
    expect(LEGAL_DATA_PENDING).toEqual({ rightsEmail: null, conversationRetention: null });
  });

  it('should provide that data by default through the token', () => {
    expect(TestBed.inject(LEGAL_DATA)).toBe(LEGAL_DATA_PENDING);
  });

  it('should allow overriding the token in TestBed', () => {
    const filled: LegalData = {
      rightsEmail: 'derechos@ejemplo.test',
      conversationRetention: { amount: 6, unit: 'months' },
    };
    TestBed.configureTestingModule({ providers: [{ provide: LEGAL_DATA, useValue: filled }] });
    expect(TestBed.inject(LEGAL_DATA)).toBe(filled);
  });

  it('should expose a valid ISO date as last update', () => {
    expect(LEGAL_LAST_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(new Date(`${LEGAL_LAST_UPDATED}T00:00:00Z`).toISOString().slice(0, 10)).toBe(
      LEGAL_LAST_UPDATED,
    );
  });
});
