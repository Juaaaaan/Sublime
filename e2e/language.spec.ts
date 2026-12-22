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
  const headerLink = page.locator('nav').first().getByRole('link', { name: /^cuidados y tiempos$/i });
  await expect(headerLink).toBeVisible();

  await page.reload({ waitUntil: 'networkidle' });

  await expect(
    page.locator('nav').first().getByRole('link', { name: /^cuidados y tiempos$/i }),
    'el idioma elegido no sobrevivio a la recarga',
  ).toBeVisible();
});

// En movil el selector vive dentro del menu.
test('the language chosen in the phone menu survives a reload', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  const control = page.locator('app-navbar button[aria-expanded]');

  await control.click();
  await page.getByRole('button', { name: /switch to spanish|cambiar a espa/i }).click();
  await page.reload({ waitUntil: 'networkidle' });
  await control.click();

  await expect(
    page.locator('#navbar-mobile-menu').getByRole('link', { name: /^cuidados y tiempos$/i }),
    'el idioma elegido no sobrevivio a la recarga',
  ).toBeVisible();
});
