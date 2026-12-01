import { test, type Page } from '@playwright/test';
import { ROUTES } from './routes';

/**
 * Capturas de pagina completa para la comparacion visual contra el diseno. No se comparan
 * automaticamente: se generan para mirarlas.
 *
 * Antes hay que **recorrer la pagina**: `NgOptimizedImage` pone `loading="lazy"` a todas las
 * imagenes que no son `priority`, asi que una captura directa deja en blanco las fotos que
 * estan por debajo del pliegue. (Antes tambien lo hacia `ScrollRevealDirective`, que dejaba
 * el contenido a opacidad 0 hasta entrar en pantalla; ya no tiene consumidores en la
 * portada, pero el recorrido sigue haciendo falta por las fotos.)
 *
 * La portada se captura ademas a 390px, el ancho de movil con el que se revisa.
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
  // Las fotos que acaban de entrar en pantalla necesitan un instante para decodificarse.
  await page.waitForTimeout(500);
}

for (const route of ROUTES) {
  test(`capture ${route.name}`, async ({ page }) => {
    await page.goto(route.path, { waitUntil: 'networkidle' });
    await revealEverything(page);
    await page.screenshot({ path: `e2e-results/screens/${route.name}.png`, fullPage: true });
  });
}

test('capture home at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await revealEverything(page);
  await page.screenshot({ path: 'e2e-results/screens/home-390.png', fullPage: true });
});

/**
 * Una captura por seccion de la portada, a 1280px y a 390px. La de pagina completa mide
 * 5000-8000px de alto y al verla se reduce hasta que no se distingue nada; estas se pueden
 * leer una a una.
 */
const SECTIONS = [
  'app-hero',
  'app-quote-band',
  'app-category-tabs',
  'app-featured-products',
  'app-workshop',
  'app-craft-relaxation',
  'app-guarantees-band',
];

for (const width of [1280, 390]) {
  test(`capture each section of the home at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await revealEverything(page);
    // La cabecera es `sticky`: sobre una captura de elemento se pinta encima de lo que haya debajo.
    await page.addStyleTag({ content: 'nav, header { position: static !important; }' });
    for (const selector of SECTIONS) {
      await page
        .locator(selector)
        .screenshot({ path: `e2e-results/screens/sections/${selector.slice(4)}-${width}.png` });
    }
  });
}
