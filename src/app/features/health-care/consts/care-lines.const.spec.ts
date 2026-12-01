import { CARE_ICONS } from './care-icons.const';
import { CARE_LINES, careKey, careLineKeys } from './care-lines.const';

describe('care lines data', () => {
  it('should define the three product lines in order', () => {
    expect(CARE_LINES.map((line) => line.id)).toEqual(['resin', 'wire', 'totes']);
  });

  for (const line of CARE_LINES) {
    describe(line.id, () => {
      it('should have four tips with an id and a known icon', () => {
        expect(line.tips.length).toBe(4);
        expect(new Set(line.tips.map((tip) => tip.id)).size).toBe(4);
        for (const tip of line.tips) {
          expect(Object.keys(CARE_ICONS)).toContain(tip.icon);
        }
      });

      it('should have a range with min below max', () => {
        expect(line.days.min).toBeGreaterThan(0);
        expect(line.days.min).toBeLessThan(line.days.max);
      });

      it('should build its keys under care.lines.<id>', () => {
        for (const key of careLineKeys(line)) {
          expect(key.startsWith(`care.lines.${line.id}.`)).toBeTrue();
        }
        expect(careLineKeys(line).length).toBe(7 + 4 * 2);
      });
    });
  }

  it('should extend the maximum only on the third line', () => {
    expect(CARE_LINES.map((line) => line.maxDaysNote)).toEqual([undefined, undefined, 7]);
    expect(CARE_LINES[2].maxDaysNote).toBeGreaterThan(CARE_LINES[2].days.max);
  });

  it('should join key segments under care', () => {
    expect(careKey('lines', 'resin', 'title')).toBe('care.lines.resin.title');
  });
});
