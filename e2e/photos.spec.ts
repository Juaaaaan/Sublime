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

    const before = await boxes(page, `${GALLERY} > [data-frame]`);
    expect(before.length).toBe(4);
    expect(before.every(([w, h]) => w > 0 && h > 0)).toBe(true);

    release();
    await loaded(page, `${GALLERY} img`);
    expect(await boxes(page, `${GALLERY} > [data-frame]`)).toEqual(before);
    // La foto cubre el marco entero.
    expect(await boxes(page, `${GALLERY} img`)).toEqual(before);
  });
}

test('the tote bags workshop card is the only one with a photo', async ({ page }) => {
  await page.goto('/talleres', { waitUntil: 'networkidle' });
  const cards = page.locator('app-workshop-card');
  await expect(cards.locator('img')).toHaveCount(1);
  await expect(cards.nth(2).locator('img')).toHaveCount(1);
  await loaded(page, 'app-workshop-card img');
});

test('the four tote bags show their mockup', async ({ page }) => {
  await page.goto('/tote-bags', { waitUntil: 'networkidle' });
  const images = page.locator('app-tote-bag-card img');
  await expect(images).toHaveCount(4);
  await loaded(page, 'app-tote-bag-card img');
  await expect(
    page.locator('app-tote-bag-card').getByText(/Foto próxima|Photo coming soon/),
  ).toHaveCount(0);
});

const FILES = [
  'images/home/rc-taller-sala.webp',
  'images/home/rc-taller-manos.webp',
  'images/home/rc-taller-pegatinas.webp',
  'images/home/rc-taller-grupo.webp',
  'images/talleres/rc-taller-tote-bags.webp',
  'images/tote/rc-tote-harry-potter.webp',
  'images/tote/rc-tote-tarde-pero-yendo.webp',
  'images/tote/rc-tote-more-amor.webp',
  'images/tote/rc-tote-madriz.webp',
  'images/personaliza/models/choker-astral.webp',
  'images/personaliza/models/choker-caramelo.webp',
  'images/personaliza/models/choker-ambar.webp',
  'images/personaliza/models/earcuff-nyx.webp',
];

test('every published photo is a small WebP without metadata', async ({ request }) => {
  for (const file of FILES) {
    const response = await request.get(`/${file}`);
    expect(response.status(), file).toBe(200);
    expect(response.headers()['content-type'], file).toBe('image/webp');
    const body = await response.body();
    expect(body.length, file).toBeLessThan(200_000);

    // Se recorren los trozos RIFF: solo puede haber imagen, nada de EXIF, XMP ni perfil ICC.
    const chunks: string[] = [];
    for (let at = 12; at + 8 <= body.length; ) {
      const size = body.readUInt32LE(at + 4);
      chunks.push(body.toString('latin1', at, at + 4));
      at += 8 + size + (size % 2);
    }
    expect(chunks.length, file).toBeGreaterThan(0);
    expect(
      chunks.filter((c) => ['EXIF', 'XMP ', 'ICCP'].includes(c)),
      file,
    ).toEqual([]);
  }
});

for (const [path, pattern, frames] of [
  ['/talleres', '**/images/talleres/rc-*', 'app-workshop-card:has(img) div:has(> img)'],
  ['/tote-bags', '**/images/tote/rc-*', 'app-tote-bag-card:has(img) app-card-media'],
] as const) {
  for (const width of [320, 1280]) {
    test(`${path} reserves its photo frames before they arrive at ${width}px`, async ({ page }) => {
      let release!: () => void;
      const held = new Promise<void>((resolve) => (release = resolve));
      await page.route(pattern, async (route) => {
        await held;
        await route.continue();
      });
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await page.locator(frames).first().scrollIntoViewIfNeeded();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForLoadState('networkidle', { timeout: 2000 }).catch(() => undefined);

      const before = await boxes(page, frames);
      expect(before.length).toBeGreaterThan(0);
      expect(before.every(([w, h]) => w > 0 && h > 0)).toBe(true);

      release();
      await loaded(page, `${frames} img`);
      expect(await boxes(page, frames)).toEqual(before);
    });
  }
}

// Bajo `lg` la tarjeta ocupa todo el ancho: con 288px fijos se cortaba la cabeza.
for (const width of [390, 768, 1023, 1024, 1280]) {
  test(`the tote bags workshop photo keeps the head in frame at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/talleres', { waitUntil: 'networkidle' });
    const [frame] = await boxes(page, 'app-workshop-card div:has(> img)');
    if (width < 1024) {
      expect(frame[0] / frame[1]).toBeCloseTo(4 / 3, 1);
    } else {
      // Mas estrecha que la foto: `object-cover` recorta los lados, nunca por arriba.
      expect(frame[1]).toBe(288);
      expect(frame[0] / frame[1]).toBeLessThanOrEqual(4 / 3);
    }
  });
}

// Requirement «A failure looks like a failure»: sin foto queda el texto alternativo, no un hueco.
test('a photo that fails to load leaves its description, not an unexplained hole', async ({
  page,
}) => {
  await page.route('**/images/{home,talleres}/rc-taller-*', (route) => route.abort());
  for (const [path, selector, count] of [
    ['/', `${GALLERY} img`, 4],
    ['/talleres', 'app-workshop-card img', 1],
  ] as const) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const images = page.locator(selector);
    await expect(images).toHaveCount(count);
    for (const image of await images.all()) {
      await image.scrollIntoViewIfNeeded();
      await expect(image).toBeVisible();
      await expect(image).toHaveAttribute('alt', /\S{3,}/);
      expect((await image.boundingBox())!.height).toBeGreaterThan(100);
    }
  }
});

test('a mockup that fails to load falls back to the missing photo box', async ({ page }) => {
  await page.route('**/images/tote/rc-*', (route) => route.abort());
  await page.goto('/tote-bags', { waitUntil: 'networkidle' });
  for (const card of await page.locator('app-tote-bag-card').all()) {
    await card.scrollIntoViewIfNeeded();
  }
  await expect(page.locator('app-tote-bag-card img')).toHaveCount(0);
  await expect(
    page.locator('app-tote-bag-card').getByText(/Foto próxima|Photo coming soon/),
  ).toHaveCount(4);
});
