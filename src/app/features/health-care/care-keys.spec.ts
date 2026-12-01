import en from '../../../../public/i18n/en.json';
import es from '../../../../public/i18n/es.json';
import { CARE_LINES, careKey, careLineKeys } from './consts/care-lines.const';

interface Tree {
  [key: string]: string | Tree;
}

/** Hojas de un arbol de traducciones, con su ruta completa: `a.b.c`. */
function leaves(tree: Tree, prefix = ''): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>((acc, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string'
      ? { ...acc, [path]: value }
      : { ...acc, ...leaves(value, path) };
  }, {});
}

/** Claves fijas que las plantillas de la pagina escriben a mano (el resto sale de `consts/`). */
const STATIC_KEYS = [
  'hero.eyebrow',
  'hero.title',
  'hero.intro',
  'highlights.title',
  ...['craft', 'time', 'pack'].flatMap((id) => [`highlights.${id}.title`, `highlights.${id}.text`]),
  'lines.time_label',
  'lines.unit',
  'lines.max_note',
  'lines.tip_label',
  'shipping.eyebrow',
  'shipping.title',
  'shipping.intro',
  'shipping.mainland.title',
  'shipping.mainland.time',
  'shipping.mainland.rate',
  'shipping.mainland.text',
  'shipping.mainland.foot',
  'shipping.hand.title',
  'shipping.hand.figure',
  'shipping.hand.text',
  'shipping.hand.towns_before',
  'shipping.hand.towns_after',
  'shipping.hand.foot',
  'shipping.returns.title',
  'shipping.returns.text',
].map((key) => careKey(key));

/** Palabras que la pagina no puede afirmar (P-4, P-7): ver `proposal.md`. */
const UNCONFIRMED = [
  /biodegrad/i,
  /org[aá]nic/i,
  /hipoal[eé]rg|hypoallerg/i,
  /seguimiento|tracking/i,
  /perales|tielmes|morata|arganda|madrid/i,
];

describe('care i18n keys', () => {
  const esLeaves = leaves(es as Tree);
  const enLeaves = leaves(en as Tree);
  const isCare = (key: string) => key.startsWith('care.');
  // Hasta la tarea 3.1 la pagina antigua sigue usando `care.title_section.*`.
  const isNewCare = (key: string) => isCare(key) && !key.startsWith('care.title_section.');

  const required = [...STATIC_KEYS, ...CARE_LINES.flatMap((line) => careLineKeys(line))];

  it('should find every key the page builds in both languages', () => {
    for (const key of required) {
      expect(esLeaves[key]).withContext(`es ${key}`).toBeTruthy();
      expect(enLeaves[key]).withContext(`en ${key}`).toBeTruthy();
    }
  });

  it('should hold the same set of care keys in both languages', () => {
    const esKeys = Object.keys(esLeaves).filter(isCare).sort();
    const enKeys = Object.keys(enLeaves).filter(isCare).sort();
    expect(enKeys).toEqual(esKeys);
  });

  it('should not carry a key the page never uses', () => {
    const used = new Set(required);
    const extra = Object.keys(esLeaves).filter((key) => isNewCare(key) && !used.has(key));
    expect(extra).toEqual([]);
  });

  it('should hold no number written by hand in the shipping text', () => {
    for (const leaf of [esLeaves, enLeaves]) {
      for (const key of ['care.shipping.mainland.rate', 'care.shipping.mainland.time']) {
        expect(leaf[key]).not.toMatch(/\d/);
      }
    }
  });

  for (const [lang, leafMap] of [
    ['es', esLeaves],
    ['en', enLeaves],
  ] as const) {
    it(`should make no unconfirmed claim in the ${lang} text`, () => {
      for (const [key, text] of Object.entries(leafMap).filter(([k]) => isNewCare(k))) {
        for (const pattern of UNCONFIRMED) {
          expect(text).withContext(`${lang} ${key}`).not.toMatch(pattern);
        }
      }
    });
  }
});
