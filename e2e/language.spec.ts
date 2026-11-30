import { expect, test } from '@playwright/test';

/**
 * Persistencia del idioma con una recarga **real**. Hasta ahora solo se simulaba
 * reiniciando el TestBed, que no prueba que el valor sobreviva fuera del proceso.
 */
test('the chosen language survives a reload', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });

  // Se parte de español para que el cambio sea observable: Playwright navega con
  // `Accept-Language: en-US`, asi que sin esto la pagina ya vendria en ingles.
  await page.getByRole('button', { name: /switch to spanish|cambiar a espa/i }).click();
  const headerLink = page.locator('nav').first().getByRole('link', { name: /^colecciones$/i });
  await expect(headerLink).toBeVisible();

  await page.reload({ waitUntil: 'networkidle' });

  await expect(
    page.locator('nav').first().getByRole('link', { name: /^colecciones$/i }),
    'el idioma elegido no sobrevivio a la recarga',
  ).toBeVisible();
});
