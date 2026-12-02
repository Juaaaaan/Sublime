import { px, renderAt, waitForProjectStyles } from './measure';

describe('measure helpers', () => {
  it('should parse a pixel value', () => {
    expect(px('12.5px')).toBe(12.5);
  });

  it('should wait for the project styles', async () => {
    await expectAsync(waitForProjectStyles()).toBeResolved();
  });

  it('should render a markup in an iframe of the given width with the project styles', async () => {
    const { doc, view, dispose } = await renderAt('<div class="max-w-content">x</div>', 640);

    try {
      expect(view.innerWidth).toBe(640);
      expect(view.getComputedStyle(doc.querySelector('div')!).maxWidth).toBe('1200px');
      expect(doc.body.style.margin).toBe('0px');
    } finally {
      dispose();
    }
    expect(doc.defaultView).toBeNull();
  });
});
