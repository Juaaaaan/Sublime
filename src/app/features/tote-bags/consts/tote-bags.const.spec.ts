import { TOTE_BAGS } from './tote-bags.const';

describe('TOTE_BAGS', () => {
  it('should hold the 11 entries of the frame', () => {
    expect(TOTE_BAGS.length).toBe(11);
  });

  it('should have unique ids', () => {
    expect(new Set(TOTE_BAGS.map((bag) => bag.id)).size).toBe(TOTE_BAGS.length);
  });

  it('should have positive prices', () => {
    expect(TOTE_BAGS.every((bag) => bag.price > 0)).toBeTrue();
  });

  it('should leave four without badge', () => {
    expect(TOTE_BAGS.filter((bag) => !bag.badge).length).toBe(4);
  });

  it('should give a photo only to the two real designs, keeping their price', () => {
    const real = TOTE_BAGS.filter((bag) => bag.image);
    expect(real.map((bag) => [bag.name, bag.price, bag.image!.src])).toEqual([
      ['Ho-Ho-Hogwarts', 13.95, 'images/tote/rc-tote-harry-potter.webp'],
      ['Tarde, pero yendo', 13.95, 'images/tote/rc-tote-tarde-pero-yendo.webp'],
    ]);
  });

  it('should not claim certifications or copy third-party names', () => {
    const text = TOTE_BAGS.map((bag) => `${bag.name} ${bag.description}`)
      .join(' ')
      .toLowerCase();
    expect(text).not.toMatch(/org[aá]nic|natural|potter/);
  });
});
