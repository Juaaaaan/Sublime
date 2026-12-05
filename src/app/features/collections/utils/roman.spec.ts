import { toRoman } from './roman';

describe('toRoman', () => {
  it('should number the chapters in roman numerals', () => {
    expect([1, 2, 3, 4, 5, 9, 14, 40, 99].map(toRoman)).toEqual([
      'I',
      'II',
      'III',
      'IV',
      'V',
      'IX',
      'XIV',
      'XL',
      'XCIX',
    ]);
  });
});
