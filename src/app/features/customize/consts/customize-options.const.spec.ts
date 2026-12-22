import es from '../../../../../public/i18n/es.json';
import en from '../../../../../public/i18n/en.json';
import {
  CUSTOMIZE_CATEGORIES,
  CUSTOMIZE_CLEAR_COLOUR,
  CUSTOMIZE_COLOUR_FAMILIES,
  CUSTOMIZE_FINISHES,
  CUSTOMIZE_PIECES,
  CUSTOMIZE_VISIBLE_FAMILIES,
} from './customize-options.const';

const colours = CUSTOMIZE_COLOUR_FAMILIES.flatMap((family) => [...family.colours]);
const keys = (node: object) => Object.keys(node).sort();

describe('customize options', () => {
  it('should offer 30 pigments with unique keys, names and samples', () => {
    expect(colours.length).toBe(30);
    expect(new Set(colours.map((c) => c.key)).size).toBe(30);
    expect(new Set(colours.map((c) => c.pigment)).size).toBe(30);
    expect(new Set(colours.map((c) => c.swatchClass)).size).toBe(30);
    expect(colours.map((c) => c.key as string)).not.toContain(CUSTOMIZE_CLEAR_COLOUR.key);
  });

  it('should show 12 colours and fold the other 18', () => {
    const count = (families: readonly { colours: readonly unknown[] }[]) =>
      families.reduce((total, family) => total + family.colours.length, 0);

    expect(count(CUSTOMIZE_COLOUR_FAMILIES.slice(0, CUSTOMIZE_VISIBLE_FAMILIES))).toBe(12);
    expect(count(CUSTOMIZE_COLOUR_FAMILIES.slice(CUSTOMIZE_VISIBLE_FAMILIES))).toBe(18);
  });

  for (const [lang, dictionary] of [
    ['es', es],
    ['en', en],
  ] as const) {
    it(`should name every option in ${lang}, with no name repeated among colours`, () => {
      const { customize } = dictionary;
      const pieces = CUSTOMIZE_CATEGORIES.flatMap((category) => [...CUSTOMIZE_PIECES[category]]);

      for (const category of CUSTOMIZE_CATEGORIES) {
        expect(customize.categories[category]).toBeTruthy();
      }
      expect(keys(customize.pieces)).toEqual([...pieces].sort());
      expect(keys(customize.finishes)).toEqual(CUSTOMIZE_FINISHES.map((f) => f.key).sort());
      expect(keys(customize.families)).toEqual(CUSTOMIZE_COLOUR_FAMILIES.map((f) => f.key).sort());
      expect(keys(customize.colours)).toEqual(
        [CUSTOMIZE_CLEAR_COLOUR.key, ...colours.map((c) => c.key)].sort(),
      );
      expect(new Set(Object.values(customize.colours)).size).toBe(31);
    });
  }

  it('should paint a different colour for every pigment and finish', () => {
    const samples = [...colours, ...CUSTOMIZE_FINISHES].map(({ swatchClass }) => {
      const sample = document.createElement('span');
      sample.className = swatchClass;
      document.body.appendChild(sample);
      const colour = getComputedStyle(sample).backgroundColor;
      sample.remove();
      return colour;
    });

    expect(samples).not.toContain('rgba(0, 0, 0, 0)');
    expect(new Set(samples).size).toBe(samples.length);
  });
});
