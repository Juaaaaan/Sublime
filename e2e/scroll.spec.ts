import { expect, test } from '@playwright/test';

/**
 * Restauracion del scroll al navegar. Sin `withInMemoryScrolling` el router deja la
 * posicion de la pagina anterior: entrar en /contacto desde mitad de la home
 * aterrizaba a media pagina.
 */
test('navigating through the menu starts at the top, and going back restores the scroll', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });

  await page.evaluate(() => window.scrollTo(0, 600));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  const before = await page.evaluate(() => window.scrollY);

  await page.locator('nav a[href="/contacto"]').first().click();
  await expect(page).toHaveURL(/\/contacto$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(before);
});
