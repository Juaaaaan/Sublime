import { expect, Page, test } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/** Change `real-photos`: las fotos llegan del propio sitio y no mueven nada al hacerlo. */
test.beforeEach(async ({ page }) => {
  await stubVercelInsights(page);
});

/** Fuerza las diferidas y espera a que todas las que casan hayan decodificado. */
async function loaded(page: Page, selector: string): Promise<void> {
  const images = page.locator(selector);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
      .toBe(true);
  }
}

const boxes = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((nodes) =>
    nodes.map((n) => {
      const r = n.getBoundingClientRect();
      return [Math.round(r.width), Math.round(r.height)];
    }),
  );

const GALLERY = '[data-testid="workshop-gallery"]';

for (const width of [320, 1280]) {
  test(`the home gallery reserves its frames before the photos arrive at ${width}px`, async ({
    page,
  }) => {
    let release!: () => void;
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route('**/images/home/rc-taller-*', async (route) => {
      await held;
      await route.continue();
    });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.locator(GALLERY).scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);

    const before = await boxes(page, `${GALLERY} > *`);
    expect(before.length).toBe(4);
    expect(before.every(([w, h]) => w > 0 && h > 0)).toBe(true);

    release();
    await loaded(page, `${GALLERY} img`);
    expect(await boxes(page, `${GALLERY} > *`)).toEqual(before);
    // La foto cubre el marco entero.
    expect(await boxes(page, `${GALLERY} img`)).toEqual(before);
  });
}
