import { JEWELRY_CATEGORY_SLUGS } from './jewelry-categories.const';
import { JEWELRY_CTA_CLASSES } from './jewelry-cta.const';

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

  describe('JEWELRY_CTA_CLASSES', () => {
    const classes = JEWELRY_CTA_CLASSES.split(' ');

    it('should carry no hex colour nor arbitrary value', () => {
      expect(JEWELRY_CTA_CLASSES).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(classes.some((c) => c.includes('[') || c.includes(']'))).toBeFalse();
    });

    it('should keep the 44px height and the shared focus ring', () => {
      expect(classes).toContain('min-h-11');
      expect(classes).toContain('focus-visible:outline-2');
      expect(classes).toContain('focus-visible:outline-primary');
      expect(classes).not.toContain('outline-none');
    });
  });
});
