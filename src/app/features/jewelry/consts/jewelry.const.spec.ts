import { JEWELRY_CATEGORY_SLUGS } from './jewelry-categories.const';

describe('jewelry consts', () => {
  it('should list the five categories in presentation order', () => {
    expect([...JEWELRY_CATEGORY_SLUGS]).toEqual([
      'pendientes',
      'colgantes',
      'pulseras',
      'earcuff',
      'chokers',
    ]);
  });

  it('should leave out rings and keyrings', () => {
    const slugs: readonly string[] = JEWELRY_CATEGORY_SLUGS;
    expect(slugs).not.toContain('anillos');
    expect(slugs).not.toContain('llaveros');
  });

  it('should have no repeated slug', () => {
    expect(new Set(JEWELRY_CATEGORY_SLUGS).size).toBe(JEWELRY_CATEGORY_SLUGS.length);
  });
});
