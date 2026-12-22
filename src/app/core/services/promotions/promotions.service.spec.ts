import { PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  BIRTHDAY_COUPON,
  CLOCK,
  PROMOTIONS,
  WELCOME_COUPON,
} from '../../../shared/consts/promotions/promotions.const';
import { PromotionsService } from './promotions.service';

/*
 * Los instantes se escriben con desfase explicito: en enero Madrid va en UTC+1 y en julio en
 * UTC+2. Para probar que la zona del dispositivo no cuenta, este fichero se puede lanzar con
 * `TZ=America/Los_Angeles` o cualquier otra.
 */
const BIRTHDAY_NOON = '2027-01-27T12:00:00+01:00';
const PLAIN_DAY = '2027-01-20T12:00:00+01:00';

describe('PromotionsService', () => {
  let now: Date;

  const at = (iso: string): void => {
    now = new Date(iso);
  };

  /** El servicio tal y como queda tras el primer renderizado. */
  function create(platform = 'browser'): PromotionsService {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: PLATFORM_ID, useValue: platform },
        { provide: CLOCK, useValue: () => now },
      ],
    });
    const service = TestBed.inject(PromotionsService);
    TestBed.tick();
    return service;
  }

  beforeEach(() => at(PLAIN_DAY));

  describe('the constant', () => {
    it('should declare both coupons with their percentage and date', () => {
      expect(PROMOTIONS).toEqual([WELCOME_COUPON, BIRTHDAY_COUPON]);
      expect(WELCOME_COUPON).toEqual({ code: 'BIENVENIDA', percent: 10 });
      expect(BIRTHDAY_COUPON).toEqual({
        code: 'CUMPLESUBLIME',
        percent: 7,
        onlyOn: { month: 1, day: 27 },
      });
    });
  });

  describe('dates', () => {
    const cases: [string, boolean][] = [
      ['2027-01-26T23:59:59+01:00', false],
      ['2027-01-27T00:00:00+01:00', true],
      ['2027-01-27T23:59:59+01:00', true],
      ['2027-01-28T00:00:00+01:00', false],
      // La misma fecha en otro ano.
      ['2028-01-27T12:00:00+01:00', true],
      // En Los Angeles todavia es 26; en Tokio ya es 27 cuando en Madrid es 26.
      ['2027-01-26T15:00:00-08:00', true],
      ['2027-01-27T07:00:00+09:00', false],
    ];

    for (const [instant, expected] of cases) {
      it(`should answer ${expected} to the birthday at ${instant}`, () => {
        at(instant);

        expect(create().isBirthday()).toBe(expected);
      });
    }

    const fridays: [string, boolean][] = [
      ['2027-01-28T23:59:59+01:00', false],
      ['2027-01-29T00:00:00+01:00', true],
      ['2027-01-29T23:59:59+01:00', true],
      ['2027-01-30T00:00:00+01:00', false],
      // Horario de verano: viernes en Madrid, jueves en UTC.
      ['2027-07-01T22:00:00Z', true],
      ['2027-07-02T22:00:00Z', false],
    ];

    for (const [instant, expected] of fridays) {
      it(`should answer ${expected} to Friday at ${instant}`, () => {
        at(instant);

        expect(create().isFriday()).toBe(expected);
      });
    }

    it('should know no date before the first render', () => {
      at('2027-01-29T12:00:00+01:00');
      const clock = jasmine.createSpy('clock').and.callFake(() => now);
      TestBed.configureTestingModule({
        providers: [provideZonelessChangeDetection(), { provide: CLOCK, useValue: clock }],
      });

      const service = TestBed.inject(PromotionsService);

      expect(clock).not.toHaveBeenCalled();
      expect(service.isFriday()).toBeFalse();
      expect(service.isBirthday()).toBeFalse();
    });

    it('should never read the clock on the server', () => {
      at(BIRTHDAY_NOON);
      const service = create('server');

      service.refresh();

      expect(service.isBirthday()).toBeFalse();
      expect(service.apply('CUMPLESUBLIME')).toBeFalse();
    });

    it('should follow the clock when it is refreshed, not before', () => {
      const service = create();

      at(BIRTHDAY_NOON);
      expect(service.isBirthday()).toBeFalse();

      service.refresh();
      expect(service.isBirthday()).toBeTrue();
    });

    it('should use the real clock when none is provided', () => {
      TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });

      expect(Math.abs(TestBed.inject(CLOCK)().getTime() - Date.now())).toBeLessThan(1000);
    });
  });

  describe('coupon', () => {
    it('should start without a coupon and without discount', () => {
      const service = create();

      expect(service.coupon()).toBeNull();
      expect(service.discountFor(46)).toBe(0);
    });

    it('should apply a code ignoring case and outer spaces', () => {
      const service = create();

      expect(service.apply('  bienvenida ')).toBeTrue();
      expect(service.coupon()).toEqual(WELCOME_COUPON);
    });

    it('should reject an unknown code and keep the applied one', () => {
      const service = create();
      service.apply('BIENVENIDA');

      for (const code of ['', 'NADA', 'BIEN VENIDA']) {
        expect(service.apply(code)).withContext(code).toBeFalse();
      }
      expect(service.coupon()).toEqual(WELCOME_COUPON);
    });

    it('should reject the birthday code out of its day', () => {
      const service = create();

      expect(service.apply('CUMPLESUBLIME')).toBeFalse();
      expect(service.coupon()).toBeNull();
    });

    it('should read the date again when a code is applied', () => {
      const service = create();
      at(BIRTHDAY_NOON);

      expect(service.apply('cumplesublime')).toBeTrue();
      expect(service.coupon()).toEqual(BIRTHDAY_COUPON);
    });

    it('should replace the coupon, never add up', () => {
      at(BIRTHDAY_NOON);
      const service = create();
      service.apply('BIENVENIDA');

      service.apply('CUMPLESUBLIME');

      expect(service.coupon()).toEqual(BIRTHDAY_COUPON);
      expect(service.discountFor(100)).toBe(7);
    });

    it('should remove the coupon', () => {
      const service = create();
      service.apply('BIENVENIDA');

      service.remove();

      expect(service.coupon()).toBeNull();
      expect(service.discountFor(46)).toBe(0);
    });

    it('should drop the birthday coupon once its day is over', () => {
      at('2027-01-27T23:59:00+01:00');
      const service = create();
      service.apply('CUMPLESUBLIME');

      at('2027-01-28T00:00:00+01:00');
      service.refresh();

      expect(service.coupon()).toBeNull();
      expect(service.discountFor(100)).toBe(0);
    });

    it('should round the discount to cents', () => {
      at(BIRTHDAY_NOON);
      const service = create();

      service.apply('BIENVENIDA');
      expect(service.discountFor(46)).toBe(4.6);
      expect(service.discountFor(44.99)).toBe(4.5);

      service.apply('CUMPLESUBLIME');
      expect(service.discountFor(12.99)).toBe(0.91);
      expect(service.discountFor(0)).toBe(0);
    });
  });
});
