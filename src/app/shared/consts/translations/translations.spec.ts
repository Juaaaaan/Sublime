import es from '../../../../../public/i18n/es.json';
import en from '../../../../../public/i18n/en.json';

/** Claves hoja de un objeto anidado, con su ruta completa: `hero.stats.flowers.value`. */
function leafKeys(node: object, prefix = ''): string[] {
  return Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? leafKeys(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

describe('translations', () => {
  const esKeys = leafKeys(es);
  const enKeys = leafKeys(en);

  it('should have the same set of keys in es.json and en.json', () => {
    expect(esKeys.filter((key) => !enKeys.includes(key))).toEqual([]);
    expect(enKeys.filter((key) => !esKeys.includes(key))).toEqual([]);
  });

  it('should not leave any key empty', () => {
    const flat = (node: object): string[] =>
      Object.values(node).flatMap((v) => (typeof v === 'object' && v !== null ? flat(v) : [v]));
    for (const dictionary of [es, en]) {
      expect(flat(dictionary).filter((value) => String(value).trim() === '')).toEqual([]);
    }
  });
});
