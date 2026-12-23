import { expect, test, type Page } from '@playwright/test';

/** La foto de la portada se mueve dentro de su marco al bajar, salvo con movimiento reducido. */

/** Cuanto se ha movido la foto respecto a su marco, y si sigue cubriendolo entero. */
const offset = (page: Page) =>
  page.evaluate(() => {
    const frame = document.querySelector('.hero-figure')!.getBoundingClientRect();
    const photo = document.querySelector('.hero-parallax')!.getBoundingClientRect();
    return {
      shift: photo.top - frame.top,
      covers: photo.top <= frame.top + 0.5 && photo.bottom >= frame.bottom - 0.5,
    };
  });

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`hero photo on scroll with reducedMotion ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto('/');
    const before = await offset(page);
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(500);
    const after = await offset(page);

    expect(before.covers).toBe(true);
    expect(after.covers).toBe(true);
    if (motion === 'reduce') {
      expect(before.shift).toBe(0);
      expect(after.shift).toBe(0);
    } else {
      expect(after.shift).toBeGreaterThan(before.shift + 100);
    }
  });
}
