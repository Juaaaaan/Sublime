import { test } from '@playwright/test';
import { ROUTES } from './routes';

/**
 * Capturas de pagina completa, para la comparacion visual contra Figma que ningun change
 * ha podido hacer todavia. No se comparan automaticamente: se generan para mirarlas.
 */
for (const route of ROUTES) {
  test(`capture ${route.name}`, async ({ page }) => {
    await page.goto(route.path, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `e2e-results/screens/${route.name}.png`, fullPage: true });
  });
}
