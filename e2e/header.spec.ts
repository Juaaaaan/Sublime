import { expect, test, type Locator, type Page } from '@playwright/test';
import { ROUTES } from './routes';
import { stubVercelInsights } from './vercel';

/**
 * Cabecera y menu desplegable (change `mobile-responsive-pass`, seccion 1).
 *
 * La cabecera es fija y recorta lo que no cabe, asi que `documentElement.scrollWidth` no
 * delata nada: aqui se miden las **cajas** de la marca y de cada control.
 */

const LANGS = [
  { locale: 'es', menu: /^(abrir|cerrar) menú$/i },
  { locale: 'en', menu: /^(open|close) menu$/i },
] as const;

const MENU_ROUTES = [
  '/',
  '/colecciones',
  '/cuidados',
  '/stock',
  '/personaliza',
  '/tote-bags',
  '/joyeria',
  '/talleres',
  '/contacto',
];

const toggle = (page: Page) => page.locator('app-navbar button[aria-controls]');
const panel = (page: Page) => page.locator('#navbar-mobile-menu');
const bar = (page: Page) => page.locator('app-navbar header > div > nav');
const visibleSwitchers = (page: Page) => page.locator('app-navbar app-language-switcher:visible');
const scrollLock = (page: Page) => page.evaluate(() => document.documentElement.style.overflow);
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

async function open(page: Page, width: number, height: number, path = '/'): Promise<string[]> {
  const failures: string[] = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('console', (m) => m.type() === 'error' && failures.push(m.text()));
  await page.setViewportSize({ width, height });
  await page.goto(path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return failures;
}

async function openMenu(page: Page): Promise<void> {
  await toggle(page).click();
  await expect(panel(page)).toBeVisible();
}

async function tabTo(page: Page, target: Locator): Promise<void> {
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(target).toBeFocused();
}

/** Cajas de la marca, de sus lineas y de los controles visibles de la fila. */
function measureRow(page: Page) {
  return page.evaluate(() => {
    const row = document.querySelector('app-navbar header > div')!;
    const visible = (el: Element) => el.getBoundingClientRect().width > 0;
    const box = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, height: r.height };
    };
    const brand = row.querySelector('a')!;
    const spans = Array.from(brand.querySelectorAll<HTMLElement>('span')).filter(visible);
    const links = Array.from(row.querySelectorAll('nav a')).filter(visible);
    const controls = Array.from(row.querySelectorAll('button')).filter(visible);
    const lineHeight = (el: Element) => parseFloat(getComputedStyle(el).lineHeight);
    return {
      row: box(row),
      brand: box(brand),
      brandParts: spans.map(box),
      brandLines: Math.round(box(spans[0]).height / lineHeight(spans[0])),
      tagline: spans.length > 1,
      controls: controls.map((c) => ({
        name: c.getAttribute('aria-label') ?? c.textContent!.trim(),
        ...box(c),
      })),
      links: links.map((a) => ({
        ...box(a),
        text: a.textContent!.trim(),
        font: getComputedStyle(a).fontSize,
        lines: Math.round(box(a).height / lineHeight(a)),
      })),
    };
  });
}

test.beforeEach(async ({ page }) => {
  await stubVercelInsights(page);
});

for (const { locale, menu } of LANGS) {
  test.describe(`header (${locale})`, () => {
    test.use({ locale });

    for (const width of [320, 390, 639, 640, 768, 1024, 1279, 1280, 1440, 1536, 1920]) {
      test(`fits its row without clipping anything at ${width}px`, async ({ page }) => {
        const failures = await open(page, width, 800);
        const m = await measureRow(page);
        const desktop = width >= 1280;

        for (const item of [m.brand, ...m.brandParts, ...m.controls, ...m.links]) {
          expect(item.left, JSON.stringify(item)).toBeGreaterThanOrEqual(0);
          expect(item.right, JSON.stringify(item)).toBeLessThanOrEqual(width);
          expect(item.top, JSON.stringify(item)).toBeGreaterThanOrEqual(m.row.top);
          expect(item.bottom, JSON.stringify(item)).toBeLessThanOrEqual(m.row.bottom);
        }
        expect(m.row.height).toBe(80);
        expect(m.brandLines).toBeLessThanOrEqual(width < 640 ? 2 : 1);
        expect(m.tagline).toBe(width >= 640);

        // Ningun control pisa la marca ni al anterior.
        let edge = (m.links.at(-1) ?? m.brand).right;
        for (const control of m.controls) {
          expect(control.left, control.name).toBeGreaterThanOrEqual(edge);
          edge = control.right;
        }

        // Selector de idioma en la fila desde `sm`; cesta siempre; menu solo sin barra.
        const names = m.controls.map((c) => c.name);
        expect(names.filter((n) => /^(ES|EN)\b/.test(n))).toHaveLength(width >= 640 ? 2 : 0);
        expect(names.filter((n) => menu.test(n))).toHaveLength(desktop ? 0 : 1);
        expect(names).toHaveLength((width >= 640 ? 2 : 0) + 1 + (desktop ? 0 : 1));
        await expect(visibleSwitchers(page)).toHaveCount(width >= 640 ? 1 : 0);

        if (desktop) {
          expect(m.links).toHaveLength(7);
          expect(m.links.filter((l) => l.lines > 1)).toEqual([]);
          expect(new Set(m.links.map((l) => l.font))).toEqual(new Set(['12px']));
          const before = m.links[0].left - m.brand.right;
          const after = m.controls[0].left - m.links.at(-1)!.right;
          console.log(`${locale} ${width}px: marca-barra ${before}px, barra-selector ${after}px`);
          expect(before).toBeGreaterThanOrEqual(16);
          expect(after).toBeGreaterThanOrEqual(16);
        } else {
          await expect(bar(page)).toBeHidden();
        }
        expect(failures).toEqual([]);
      });
    }

    for (const width of [320, 390, 768, 1024]) {
      test(`the open menu carries every page and one language selector at ${width}px`, async ({
        page,
      }) => {
        const failures = await open(page, width, 800);
        await openMenu(page);

        const hrefs = await panel(page)
          .locator('a')
          .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')));
        expect(hrefs).toEqual(MENU_ROUTES);
        await expect(page.locator('header a[href="/envios-y-devoluciones"]')).toHaveCount(0);
        await expect(visibleSwitchers(page)).toHaveCount(1);
        await expect(panel(page).locator('app-language-switcher')).toBeVisible({
          visible: width < 640,
        });

        const care = locale === 'es' ? 'Cuidados y tiempos' : 'Care & times';
        await expect(panel(page).locator('a[href="/cuidados"]')).toHaveText(care);
        await expect(page.locator('footer a[href="/cuidados"]')).toHaveText(care);

        const outside = await panel(page)
          .locator('a, button:visible')
          .evaluateAll(
            (nodes) =>
              nodes
                .map((n) => n.getBoundingClientRect())
                .filter((r) => r.left < 0 || r.right > window.innerWidth).length,
          );
        expect(outside).toBe(0);
        expect(failures).toEqual([]);
      });
    }
  });
}

test.describe('menu', () => {
  test.use({ locale: 'es' });

  test('in a 667x375 window it scrolls to its last link while the page stays put', async ({
    page,
  }) => {
    const failures = await open(page, 667, 375);
    await openMenu(page);

    const box = (await panel(page).boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(375);
    const last = panel(page).locator('a[href="/contacto"]');
    await expect(last).not.toBeInViewport();

    // El raton va en la mitad alta del menu: en Chrome sin ventana, dentro de la suite completa,
    // los giros dados a y=300 se pierden a veces (el evento llega al menu y no desplaza nada)
    // mientras a y=250 o 150 desplazan. Suelto, 80 de 80 giros a y=300 desplazan.
    await page.mouse.move(300, 200);
    await page.mouse.wheel(0, 2000);
    await expect(last).toBeInViewport({ ratio: 1 });
    // Ya al final, seguir girando no arrastra la pagina.
    await page.mouse.wheel(0, 2000);
    await page.waitForTimeout(300);
    expect(await scrollY(page)).toBe(0);

    await last.click();
    await expect(page).toHaveURL(/\/contacto$/);
    await expect(panel(page)).toHaveCount(0);
    await expect(toggle(page)).toBeFocused();
    expect(await scrollLock(page)).toBe('');
    expect(failures).toEqual([]);
  });

  test('with the keyboard: every link is reached in view, and leaving the header closes it', async ({
    page,
  }) => {
    const failures = await open(page, 667, 375);
    await tabTo(page, toggle(page));
    await page.keyboard.press('Enter');
    await expect(panel(page)).toBeVisible();

    for (const route of MENU_ROUTES) {
      await page.keyboard.press('Tab');
      const link = panel(page).locator(`a[href="${route}"]`);
      await expect(link).toBeFocused();
      await expect(link).toBeInViewport({ ratio: 1 });
    }

    await page.keyboard.press('Tab');
    await expect(panel(page)).toHaveCount(0);
    expect(await scrollLock(page)).toBe('');
    expect(await page.evaluate(() => !!document.activeElement?.closest('main'))).toBe(true);
    expect(failures).toEqual([]);
  });

  test('Escape closes it and returns the focus to its control', async ({ page }) => {
    const failures = await open(page, 390, 844);
    await tabTo(page, toggle(page));
    await page.keyboard.press('Enter');
    await expect(panel(page)).toBeVisible();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    await page.keyboard.press('Escape');

    await expect(panel(page)).toHaveCount(0);
    await expect(toggle(page)).toBeFocused();
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
    expect(await scrollLock(page)).toBe('');
    expect(failures).toEqual([]);
  });

  test('it locks the page, and a press outside the header closes it', async ({ page }) => {
    const failures = await open(page, 768, 900);
    await openMenu(page);

    await page.mouse.move(400, 860);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(300);
    expect(await scrollY(page)).toBe(0);

    // Pulsar un hueco del propio menu no lo cierra. Los enlaces ocupan todo el ancho, asi que el
    // hueco es el margen lateral del panel.
    await panel(page).click({ position: { x: 10, y: 200 } });
    await expect(panel(page)).toBeVisible();

    await page.mouse.click(5, 880);
    await expect(panel(page)).toHaveCount(0);
    await page.mouse.wheel(0, 600);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(0);
    expect(failures).toEqual([]);
  });

  test('it closes when the page changes without touching the menu', async ({ page }) => {
    const failures = await open(page, 390, 844, '/contacto');
    await openMenu(page);
    await panel(page).locator('a[href="/stock"]').click();
    await expect(page).toHaveURL(/\/stock$/);
    await openMenu(page);

    await page.goBack();

    await expect(page).toHaveURL(/\/contacto$/);
    await expect(panel(page)).toHaveCount(0);
    expect(await scrollLock(page)).toBe('');
    expect(failures).toEqual([]);
  });

  test('widening to the desktop bar folds it and frees the page', async ({ page }) => {
    const failures = await open(page, 768, 900);
    await openMenu(page);

    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(panel(page)).toHaveCount(0);
    await expect(bar(page)).toBeVisible();

    await page.setViewportSize({ width: 768, height: 900 });
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(panel(page)).toHaveCount(0);
    expect(await scrollLock(page)).toBe('');
    await page.mouse.move(400, 500);
    await page.mouse.wheel(0, 600);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(0);
    expect(failures).toEqual([]);
  });

  test('opening the cart folds it and leaves the lock of the cart panel', async ({ page }) => {
    const failures = await open(page, 390, 844);
    await openMenu(page);

    await page.locator('app-navbar button[aria-label^="Cesta"]').click();

    const drawer = page.locator('app-cart-drawer dialog');
    await expect(drawer).toBeVisible();
    await expect(panel(page)).toHaveCount(0);
    expect(await scrollLock(page)).toBe('');
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');

    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
    expect(failures).toEqual([]);
  });

  test('on a phone the language changes from inside the menu', async ({ page }) => {
    const failures = await open(page, 390, 844);
    await openMenu(page);

    await panel(page)
      .getByRole('button', { name: /cambiar a ingl|switch to english/i })
      .click();

    await expect(panel(page)).toHaveCount(0);
    await expect(toggle(page)).toBeFocused();
    await expect(toggle(page)).toHaveAccessibleName('Open menu');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await openMenu(page);
    await expect(panel(page).locator('a[href="/cuidados"]')).toHaveText('Care & times');
    expect(failures).toEqual([]);
  });
});

// Etiquetada `@dev`: los avisos de hidratacion solo existen en un build de desarrollo, y
// `console.spec.ts` recorre las rutas a 1280px, sin el menu.
test('@dev the header hydrates and opens its menu at 390px without warnings', async ({ page }) => {
  const messages: string[] = [];
  page.on('console', (m) => messages.push(m.text()));
  page.on('pageerror', (error) => messages.push(`NG0500 ${error.message}`));
  await page.setViewportSize({ width: 390, height: 844 });

  for (const route of ROUTES) {
    messages.length = 0;
    await page.goto(route.path, { waitUntil: 'networkidle' });
    expect(
      messages.some((m) => m.includes('Angular is running in development mode')),
      'ejecuta `npm run build:dev`',
    ).toBe(true);
    await openMenu(page);
    await page.keyboard.press('Escape');
    await expect(panel(page)).toHaveCount(0);

    expect(
      messages.filter((m) => /NG05\d\d/.test(m)),
      `avisos de hidratacion en ${route.path}`,
    ).toEqual([]);
  }
});
