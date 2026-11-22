import { test, type Page } from '@playwright/test';
import { ROUTES } from './routes';

/**
 * Capturas de pagina completa para la comparacion visual contra Figma. No se comparan
 * automaticamente: se generan para mirarlas.
 *
 * Antes hay que **recorrer la pagina**. La directiva `appScrollReveal` deja el contenido a
 * opacidad 0 hasta que entra en el viewport, asi que una captura directa sale con todo lo
 * que hay por debajo del pliegue en blanco: las primeras capturas de este change parecian
 * mostrar tres secciones vacias en la portada cuando en realidad habia tres tarjetas de
 * producto con sus imagenes cargadas.
 */
async function revealEverything(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const step = window.innerHeight / 2;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    window.scrollTo(0, 0);
  });
  // La transicion de la directiva dura 300ms; se espera a que termine la ultima.
  await page.waitForTimeout(500);
}

for (const route of ROUTES) {
  test(`capture ${route.name}`, async ({ page }) => {
    await page.goto(route.path, { waitUntil: 'networkidle' });
    await revealEverything(page);
    await page.screenshot({ path: `e2e-results/screens/${route.name}.png`, fullPage: true });
  });
}
