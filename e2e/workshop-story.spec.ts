import { expect, test } from '@playwright/test';

/** Relato con scroll de «En el taller»: foto fija que cambia con cada frase. */

const FRAMES = '[data-testid="workshop-gallery"] > [data-frame]';
const CAPTIONS = '[data-testid="workshop-gallery"] > .workshop-caption';

for (const [width, height] of [
  [1280, 800],
  [360, 740],
]) {
  test(`each sentence brings its photo, fully in view, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/', { waitUntil: 'networkidle' });

    // Hacia abajo y de vuelta, con la frase centrada en la franja que manda.
    for (const step of [0, 1, 2, 3, 1]) {
      const text = page.locator(CAPTIONS).nth(step).locator('span').last();
      await text.evaluate((el) => {
        const box = el.getBoundingClientRect();
        window.scrollBy(0, box.top + box.height / 2 - window.innerHeight * 0.65);
      });

      const photo = page.locator(FRAMES).nth(step);
      await expect(photo).toHaveCSS('opacity', '1');
      await expect(page.locator(`${FRAMES}.is-active`)).toHaveCount(1);
      await expect(text).toBeInViewport();

      const picture = (await photo.boundingBox())!;
      const words = (await text.boundingBox())!;
      expect(picture.y).toBeGreaterThanOrEqual(79);
      expect(picture.y + picture.height).toBeLessThanOrEqual(height);
      const apart =
        words.y >= picture.y + picture.height || words.x + words.width <= picture.x;
      expect(apart, `la frase ${step + 1} queda tapada por la foto`).toBe(true);
    }

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
  });
}

test('reduced motion keeps the grid with its four photos and no sentences', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  await expect(page.locator(CAPTIONS).first()).toBeHidden();
  for (let i = 0; i < 4; i++) {
    await expect(page.locator(FRAMES).nth(i)).toHaveCSS('opacity', '1');
    await expect(page.locator(FRAMES).nth(i)).toHaveCSS('position', 'relative');
  }
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });

  test('the grid stays, since nothing would change the photo', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator(CAPTIONS).first()).toBeHidden();
    await expect(page.locator(FRAMES).nth(3)).toHaveCSS('opacity', '1');
  });
});
