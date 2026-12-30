import { TOTE_BAGS, toteCartProduct } from './tote-bags.const';

describe('TOTE_BAGS', () => {
  it('should have unique ids', () => {
    expect(new Set(TOTE_BAGS.map((bag) => bag.id)).size).toBe(TOTE_BAGS.length);
  });

  it('should have positive prices', () => {
    expect(TOTE_BAGS.every((bag) => bag.price > 0)).toBeTrue();
  });

  it('should hold the four real bags, each with its photo and price', () => {
    expect(TOTE_BAGS.map((bag) => [bag.name, bag.price, bag.image!.src])).toEqual([
      ['Ho-Ho-Hogwarts', 13.95, 'images/tote/rc-tote-harry-potter.webp'],
      ['Tarde, pero yendo', 13.95, 'images/tote/rc-tote-tarde-pero-yendo.webp'],
      ['More amor por favor', 13.95, 'images/tote/rc-tote-more-amor.webp'],
      ['Madri-Z', 13.95, 'images/tote/rc-tote-madriz.webp'],
    ]);
  });

  it('should have a served file for every photo', async () => {
    for (const { image } of TOTE_BAGS) {
      expect((await fetch(`/${image!.src}`)).ok)
        .withContext(image!.src)
        .toBeTrue();
    }
  });

  it('should not claim certifications or copy third-party names', () => {
    const text = TOTE_BAGS.map((bag) => `${bag.name} ${bag.description}`)
      .join(' ')
      .toLowerCase();
    expect(text).not.toMatch(/org[aá]nic|natural|potter/);
  });

  it('should leave a bag without photo with no images in the cart', () => {
    expect(toteCartProduct({ ...TOTE_BAGS[0], image: undefined }).images).toEqual([]);
  });
});
