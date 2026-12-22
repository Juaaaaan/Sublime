import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/**
 * Tarea 4.3 del change `discounts-and-notices`: los avisos solo se ven un dia al ano, asi que
 * se miran con el reloj del navegador fijado. `rest/v1` devuelve listas vacias.
 */

const BIRTHDAY = new Date('2027-01-27T11:00:00Z');
const ORDINARY_DAY = new Date('2027-01-28T11:00:00Z');

test.use({ locale: 'es-ES' });

async function open(
  page: Page,
  instant: Date,
  path = '/',
  catalogue: unknown[] = [],
): Promise<string[]> {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (error) => errors.push(error.message));
  await stubVercelInsights(page);
  await page.route('**/rest/v1/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(route.request().url().includes('/products') ? catalogue : []),
    }),
  );
  await page.clock.setFixedTime(instant);
  await page.goto(path, { waitUntil: 'networkidle' });
  return errors;
}

const bar = (page: Page) => page.locator('app-birthday-bar');
const popup = (page: Page) => page.locator('dialog[data-birthday-popup]');

async function shot(page: Page, info: TestInfo, name: string): Promise<void> {
  await page.screenshot({ path: info.outputPath(`${name}.png`), animations: 'disabled' });
}

async function overflowsSideways(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const dialog = document.querySelector('dialog[data-birthday-popup]');
    const wide = (el: Element) => el.scrollWidth > el.clientWidth;
    return wide(document.documentElement) || (!!dialog && wide(dialog));
  });
}

for (const [name, viewport] of [
  ['desktop', { width: 1280, height: 900 }],
  ['320px', { width: 320, height: 640 }],
] as const) {
  test(`on 27 January the pop-up and the bar offer the coupon (${name})`, async ({
    page,
    context,
  }, info) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize(viewport);
    const errors = await open(page, BIRTHDAY);

    await expect(popup(page)).toBeVisible();
    await expect(bar(page)).toBeVisible();
    expect(await overflowsSideways(page)).toBe(false);
    await shot(page, info, `popup-${name}`);

    await popup(page)
      .getByRole('button', { name: /Copiar/ })
      .click();
    await expect(popup(page).getByRole('status')).toHaveText('Código CUMPLESUBLIME copiado.');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('CUMPLESUBLIME');

    await page.keyboard.press('Escape');
    await expect(popup(page)).toHaveCount(0);
    await expect(bar(page)).toBeVisible();
    // La barra queda debajo de la cabecera fija, no tapada por ella.
    const header = (await page.locator('app-navbar header').boundingBox())!;
    expect((await bar(page).boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
    expect(await overflowsSideways(page)).toBe(false);
    await shot(page, info, `bar-${name}`);

    await bar(page).getByRole('link', { name: 'Ir a la cesta' }).click();
    await expect(page).toHaveURL(/\/carrito$/);
    await expect(popup(page)).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test('applying from the pop-up opens the cart with the coupon on', async ({ page }) => {
  const errors = await open(page, BIRTHDAY);

  await popup(page).getByRole('link', { name: 'Aplicar en la cesta' }).click();

  await expect(page).toHaveURL(/\/carrito$/);
  await expect(popup(page)).toHaveCount(0);
  // Con la cesta vacia no hay totales: la pagina dice que el cupon queda guardado.
  await expect(page.getByTestId('coupon-saved')).toHaveText(
    'Cupón CUMPLESUBLIME guardado: se aplicará cuando añadas una pieza.',
  );
  // Y al volver, el pop-up no reaparece.
  await page.goBack();
  await expect(bar(page)).toBeVisible();
  await expect(popup(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('on an ordinary day there is no bar and no pop-up', async ({ page }) => {
  const errors = await open(page, ORDINARY_DAY);

  await expect(page.locator('app-navbar header')).toBeVisible();
  await expect(bar(page)).toHaveCount(0);
  await expect(popup(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

// Necesita `npm run build:dev`: los avisos de hidratacion no existen en produccion.
test('@dev hydration on 27 January runs without mismatch warnings', async ({ page }) => {
  const messages: string[] = [];
  page.on('console', (m) => messages.push(m.text()));
  await open(page, BIRTHDAY, '/contacto');

  await expect(popup(page)).toBeVisible();
  expect(messages.some((text) => text.includes('Angular is running in development mode'))).toBe(
    true,
  );
  expect(messages.filter((text) => /NG0?50\d/.test(text))).toEqual([]);
});

const PIECE = {
  id: 'test-piece',
  name: 'Colgante de prueba con un nombre bastante largo',
  slug: 'test-piece',
  description: '',
  price: 46,
  is_customizable: false,
  badge: null,
  category: null,
  collection: null,
  images: [],
};

async function seedCart(page: Page): Promise<void> {
  await page.addInitScript(
    (data) => localStorage.setItem('sublime.cart.v1', data),
    JSON.stringify({
      lines: [{ product: PIECE, quantity: 1, max: 10, source: 'catalogue' }],
      shipping: 'mainland',
    }),
  );
}

test('a direct visit to the cart never opens the pop-up, not even for a moment', async ({
  page,
}) => {
  await page.addInitScript(() => {
    new MutationObserver(() => {
      if (document.querySelector('dialog[data-birthday-popup]')) {
        sessionStorage.setItem('popup-seen', '1');
      }
    }).observe(document, { childList: true, subtree: true });
  });

  await open(page, BIRTHDAY, '/carrito');

  await expect(bar(page)).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('popup-seen'))).toBeNull();
});

for (const [locale, apply, total] of [
  ['es-ES', 'Aplicar cupón', /42,78/],
  ['en-GB', 'Apply coupon', /€42\.78/],
] as const) {
  test.describe(locale, () => {
    test.use({ locale });

    test(`the birthday coupon fits and totals at 320px (${locale})`, async ({ page }, info) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await seedCart(page);
      const errors = await open(page, BIRTHDAY, '/carrito', [PIECE]);

      await page.locator('app-cart-coupon input').fill('cumplesublime');
      await page.getByRole('button', { name: apply }).click();

      // 46 con el 7 % son 42,78, y el envio sigue gratis.
      await expect(page.getByTestId('total')).toHaveText(total);
      await expect(page.getByTestId('message-preview')).toContainText('CUMPLESUBLIME');
      expect(await overflowsSideways(page)).toBe(false);
      await shot(page, info, `cart-${locale}`);
      expect(errors).toEqual([]);
    });
  });
}
