import { expect, test, type Page } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/**
 * `seo-a11y-polish`, segunda pasada de QA sobre los dos arreglos de 85c12bf:
 *
 * - el panel de la cesta entra y SALE deslizando (y sin movimiento con reduced motion),
 *   medido frame a frame con un muestreador rAF en lugar de leer el CSS;
 * - la capa del menu movil: un toque real (`touchscreen.tap`) la cierra sin activar lo que hay
 *   debajo y devuelve el foco al boton; el `preventDefault` de `mousedown` no estorba al
 *   desplazamiento del menu en apaisado.
 */

test.use({ locale: 'es-ES' });

const ITEM = {
  id: 'qa-item',
  name: 'Pendientes de prueba',
  slug: 'qa-item',
  description: '',
  price: 12,
  is_customizable: false,
  badge: null,
  category: { name: 'Pendientes', slug: 'pendientes' },
  collection: null,
  images: [],
};

async function prepare(page: Page): Promise<string[]> {
  const failures: string[] = [];
  page.on('pageerror', (e) => failures.push(e.message));
  page.on('console', (m) => m.type() === 'error' && failures.push(m.text()));
  await stubVercelInsights(page);
  await page.route('**/rest/v1/**', (route) =>
    route.request().method() !== 'GET'
      ? route.abort()
      : route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(route.request().url().includes('/categories') ? [] : [ITEM]),
        }),
  );
  await page.addInitScript(
    (data) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem('sublime.cart.v1', data);
        sessionStorage.setItem('seeded', '1');
      }
    },
    JSON.stringify({
      lines: [{ product: ITEM, quantity: 1, max: 5, source: 'catalogue' }],
      shipping: 'mainland',
    }),
  );
  return failures;
}

const cartButton = (page: Page) => page.locator('app-navbar button[aria-label^="Cesta"]');
const toggle = (page: Page) => page.locator('app-navbar button[aria-expanded]');
const panel = (page: Page) => page.locator('#navbar-mobile-menu');

/** Arranca el muestreador: `left` del panel en cada frame mientras mida algo. */
function sample(page: Page, key: string) {
  return page.evaluate((k) => {
    const w = window as unknown as Record<string, number[]>;
    w[k] = [];
    const until = performance.now() + 2000;
    const tick = () => {
      const box = document.querySelector('dialog')?.getBoundingClientRect();
      if (box && box.width > 0) w[k].push(box.left);
      if (performance.now() < until) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, key);
}

const samples = (page: Page, key: string) =>
  page.evaluate((k) => (window as unknown as Record<string, number[]>)[k], key);

test.describe('cart panel motion, sampled frame by frame at 1280px', () => {
  test('without reduced motion it slides in and out through intermediate frames', async ({
    page,
  }) => {
    const failures = await prepare(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/cuidados', { waitUntil: 'networkidle' });

    await sample(page, '__in');
    await cartButton(page).click();
    await expect(page.locator('dialog')).toBeVisible();
    await page.waitForTimeout(600);
    const entry = await samples(page, '__in');
    const rest = await page.evaluate(
      () => window.innerWidth - document.querySelector('dialog')!.offsetWidth,
    );
    const width = await page.evaluate(() => document.querySelector('dialog')!.offsetWidth);
    const inbetweenIn = entry.filter((left) => left > rest + 5 && left < rest + width - 5);
    expect(inbetweenIn.length, `frames intermedios de entrada: ${entry.join(',')}`).toBeGreaterThan(
      2,
    );

    await sample(page, '__out');
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog')).toHaveCount(0);
    await page.waitForTimeout(100);
    const exit = await samples(page, '__out');
    const inbetweenOut = exit.filter((left) => left > rest + 5 && left < rest + width - 5);
    expect(inbetweenOut.length, `frames intermedios de salida: ${exit.join(',')}`).toBeGreaterThan(
      2,
    );
    // La salida avanza hacia fuera, no a saltos hacia dentro.
    for (let i = 1; i < exit.length; i++) expect(exit[i]).toBeGreaterThanOrEqual(exit[i - 1] - 0.5);
    expect(failures).toEqual([]);
  });

  test('with reduced motion there is no transition at all', async ({ page }) => {
    const failures = await prepare(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/cuidados', { waitUntil: 'networkidle' });

    await sample(page, '__in');
    await cartButton(page).click();
    await expect(page.locator('dialog')).toBeVisible();
    await page.waitForTimeout(400);
    const rest = await page.evaluate(
      () => window.innerWidth - document.querySelector('dialog')!.offsetWidth,
    );
    const entry = await samples(page, '__in');
    expect(
      entry.filter((left) => left > rest + 5),
      `entrada: ${entry.join(',')}`,
    ).toEqual([]);

    await sample(page, '__out');
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog')).toHaveCount(0);
    await page.waitForTimeout(100);
    const exit = await samples(page, '__out');
    expect(
      exit.filter((left) => left > rest + 5),
      `salida: ${exit.join(',')}`,
    ).toEqual([]);
    expect(failures).toEqual([]);
  });
});

/** Alfa de `dialog::backdrop` en cada frame mientras el dialogo exista. */
function sampleBackdrop(page: Page, key: string) {
  return page.evaluate((k) => {
    const w = window as unknown as Record<string, number[]>;
    w[k] = [];
    const until = performance.now() + 2000;
    const alpha = (color: string) => {
      const match = /\/\s*([\d.e+-]+)\)$/.exec(color) ?? /,\s*([\d.e+-]+)\)$/.exec(color);
      return match ? Number(match[1]) : 1;
    };
    const tick = () => {
      const dialog = document.querySelector('dialog');
      if (dialog) w[k].push(alpha(getComputedStyle(dialog, '::backdrop').backgroundColor));
      if (performance.now() < until) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, key);
}

test.describe('cart panel backdrop, sampled frame by frame at 1280px', () => {
  test('without reduced motion the backdrop fades in and out', async ({ page }) => {
    const failures = await prepare(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/cuidados', { waitUntil: 'networkidle' });

    await sampleBackdrop(page, '__bin');
    await cartButton(page).click();
    await expect(page.locator('dialog')).toBeVisible();
    await page.waitForTimeout(600);
    const entry = await samples(page, '__bin');
    const shown = Math.max(...entry);
    expect(shown, `alfa de reposo: ${entry.join(',')}`).toBeGreaterThan(0.2);
    expect(
      entry.filter((a) => a > 0.02 && a < shown - 0.02).length,
      `entrada: ${entry}`,
    ).toBeGreaterThan(2);
    // Sube sin retroceder.
    for (let i = 1; i < entry.length; i++)
      expect(entry[i]).toBeGreaterThanOrEqual(entry[i - 1] - 0.01);

    await sampleBackdrop(page, '__bout');
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog')).toHaveCount(0);
    await page.waitForTimeout(100);
    const exit = await samples(page, '__bout');
    expect(
      exit.filter((a) => a > 0.02 && a < shown - 0.02).length,
      `salida: ${exit}`,
    ).toBeGreaterThan(2);
    for (let i = 1; i < exit.length; i++) expect(exit[i]).toBeLessThanOrEqual(exit[i - 1] + 0.01);
    expect(failures).toEqual([]);
  });

  test('with reduced motion the backdrop does not fade', async ({ page }) => {
    const failures = await prepare(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/cuidados', { waitUntil: 'networkidle' });

    await sampleBackdrop(page, '__bin');
    await cartButton(page).click();
    await expect(page.locator('dialog')).toBeVisible();
    await page.waitForTimeout(400);
    const entry = await samples(page, '__bin');
    expect(
      entry.filter((a) => a > 0.02 && a < 0.28),
      `entrada: ${entry}`,
    ).toEqual([]);
    expect(Math.max(...entry)).toBeGreaterThan(0.2);

    await sampleBackdrop(page, '__bout');
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog')).toHaveCount(0);
    await page.waitForTimeout(100);
    const exit = await samples(page, '__bout');
    expect(
      exit.filter((a) => a > 0.02 && a < 0.28),
      `salida: ${exit}`,
    ).toEqual([]);
    expect(failures).toEqual([]);
  });
});

test.describe('touch on the menu layer at 390px', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('a real tap closes the menu, activates nothing underneath and returns the focus', async ({
    page,
  }) => {
    const failures = await prepare(page);
    await page.goto('/stock', { waitUntil: 'networkidle' });
    await toggle(page).tap();
    await expect(panel(page)).toBeVisible();
    await panel(page).locator('a').first().focus();
    await expect(panel(page).locator('a').first()).toBeFocused();

    // Un punto de la capa por debajo del que haya un enlace o boton de la pagina.
    const target = await page.evaluate(() => {
      const backdrop = document.querySelector('[data-testid="menu-backdrop"]')!;
      const menu = document.querySelector('#navbar-mobile-menu')!.getBoundingClientRect();
      for (let y = Math.ceil(menu.bottom) + 4; y < window.innerHeight; y += 6) {
        for (let x = 10; x < window.innerWidth; x += 10) {
          const stack = document.elementsFromPoint(x, y);
          if (stack[0] !== backdrop) continue;
          if (stack.some((el) => el.closest('a[href], button') && !backdrop.contains(el))) {
            return { x, y };
          }
        }
      }
      return null;
    });
    expect(target, 'hay un control de la pagina bajo la capa').not.toBeNull();

    await page.evaluate(() => {
      const w = window as unknown as { __clicks: string[] };
      w.__clicks = [];
      document.addEventListener(
        'click',
        (e) =>
          w.__clicks.push(
            (e.target as HTMLElement).dataset['testid'] ?? (e.target as HTMLElement).tagName,
          ),
        true,
      );
    });
    const before = page.url();
    await page.touchscreen.tap(target!.x, target!.y);

    await expect(panel(page)).toHaveCount(0);
    await expect(toggle(page)).toBeFocused();
    expect(page.url()).toBe(before);
    expect(
      await page.evaluate(() => (window as unknown as { __clicks: string[] }).__clicks),
    ).toEqual(['menu-backdrop']);
    expect(failures).toEqual([]);
  });
});

test.describe('mouse press on the menu in landscape (667x375)', () => {
  test.use({ viewport: { width: 667, height: 375 } });

  test('pressing and dragging on the menu scrollbar zone keeps the menu open and scrollable', async ({
    page,
  }) => {
    const failures = await prepare(page);
    await page.goto('/stock', { waitUntil: 'networkidle' });
    await toggle(page).click();
    await expect(panel(page)).toBeVisible();
    const metrics = await panel(page).evaluate((el) => ({
      overflow: el.scrollHeight - el.clientHeight,
      top: el.getBoundingClientRect().top,
      right: el.getBoundingClientRect().right,
      height: el.getBoundingClientRect().height,
    }));
    expect(metrics.overflow, 'el menu desborda y necesita desplazarse').toBeGreaterThan(0);

    // Pulsar, arrastrar y soltar en el borde derecho del panel, donde esta la barra.
    await page.mouse.move(metrics.right - 3, metrics.top + 20);
    await page.mouse.down();
    await page.mouse.move(metrics.right - 3, metrics.top + metrics.height - 10, { steps: 8 });
    await page.mouse.up();
    await expect(panel(page)).toBeVisible();

    await page.mouse.move(metrics.right / 2, metrics.top + metrics.height / 2);
    await page.mouse.wheel(0, 200);
    await expect.poll(() => panel(page).evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    await expect(panel(page)).toBeVisible();
    expect(failures).toEqual([]);
  });
});
