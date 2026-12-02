import { WORKSHOPS } from './workshops.const';
import {
  buildWorkshopOptionKeys,
  CUSTOM_WORKSHOP_KEY,
  oneOf,
  peopleValidator,
  WORKSHOP_FIELD_IDS,
  WORKSHOP_FIELD_ORDER,
} from './workshop-form.const';
import { FormControl } from '@angular/forms';

describe('WORKSHOPS', () => {
  it('should hold three workshops with unique ids', () => {
    expect(WORKSHOPS.length).toBe(3);
    expect(new Set(WORKSHOPS.map((w) => w.id)).size).toBe(3);
  });

  it('should key every workshop under workshops.items.<id>', () => {
    for (const workshop of WORKSHOPS) {
      expect(workshop.i18nKey).toBe(`workshops.items.${workshop.id}`);
      expect(workshop.mediaClass.length).toBeGreaterThan(0);
    }
  });
});

describe('workshop form constants', () => {
  it('should derive the dropdown from the constant, plus the custom option', () => {
    expect(buildWorkshopOptionKeys(WORKSHOPS)).toEqual(['wire', 'uv-resin', 'totes', 'custom']);
    const withFourth = [...WORKSHOPS, { id: 'fourth' }];
    expect(buildWorkshopOptionKeys(withFourth)).toEqual([
      'wire',
      'uv-resin',
      'totes',
      'fourth',
      CUSTOM_WORKSHOP_KEY,
    ]);
  });

  it('should have one id per field, in the order the form shows them', () => {
    expect(new Set(Object.values(WORKSHOP_FIELD_IDS)).size).toBe(WORKSHOP_FIELD_ORDER.length);
    expect([...WORKSHOP_FIELD_ORDER].sort() as string[]).toEqual(
      (Object.keys(WORKSHOP_FIELD_IDS) as string[]).sort(),
    );
  });

  describe('peopleValidator', () => {
    const check = (value: string) => peopleValidator(new FormControl(value));

    for (const valid of ['1', '99', ' 12 ', '07']) {
      it(`should accept ${JSON.stringify(valid)}`, () => {
        expect(check(valid)).toBeNull();
      });
    }

    for (const invalid of ['0', '-1', '1.5', '100', 'abc', '1e1', '+3']) {
      it(`should reject ${JSON.stringify(invalid)} with the people error`, () => {
        expect(check(invalid)).toEqual({ people: true });
      });
    }

    it('should leave the empty and blank cases to requiredTrimmed', () => {
      expect(check('')).toBeNull();
      expect(check(' ')).toBeNull();
    });
  });

  describe('oneOf', () => {
    const validator = oneOf(['a', 'b'], 'workshop');
    it('should accept a listed value and an empty one', () => {
      expect(validator(new FormControl('a'))).toBeNull();
      expect(validator(new FormControl(''))).toBeNull();
    });
    it('should reject anything else with the given error', () => {
      expect(validator(new FormControl('c'))).toEqual({ workshop: true });
    });
  });
});
