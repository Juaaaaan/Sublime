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
  '/cuidados',
  '/stock',
  '/personaliza',
  '/tote-bags',
  '/joyeria',
  '/talleres',
  '/contacto',
];

const toggle = (page: Page) => page.locator('app-navbar button[aria-expanded]');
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

        // Selector de idioma en la fila desde `sm`; tema y cesta siempre; menu solo sin barra.
        const names = m.controls.map((c) => c.name);
        expect(names.filter((n) => /^(ES|EN)\b/.test(n))).toHaveLength(width >= 640 ? 2 : 0);
        expect(names.filter((n) => menu.test(n))).toHaveLength(desktop ? 0 : 1);
        // El tema y la cesta, a cualquier ancho.
        expect(names.filter((n) => /^(Modo oscuro|Dark mode)$/.test(n))).toHaveLength(1);
        expect(names).toHaveLength((width >= 640 ? 2 : 0) + 2 + (desktop ? 0 : 1));
        await expect(visibleSwitchers(page)).toHaveCount(width >= 640 ? 1 : 0);

        if (desktop) {
          expect(m.links).toHaveLength(6);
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

        // Paginas legales (change `legal-pages`): solo en el pie, ni en la cabecera ni en el menu.
        const legal = [
          ['/aviso-legal', locale === 'es' ? 'Aviso legal' : 'Legal notice'],
          [
            '/politica-de-privacidad',
            locale === 'es' ? 'Política de privacidad' : 'Privacy policy',
          ],
          [
            '/terminos-y-condiciones',
            locale === 'es' ? 'Términos y condiciones' : 'Terms and conditions',
          ],
        ] as const;
        for (const [href, label] of legal) {
          await expect(page.locator(`footer a[href="${href}"]`)).toHaveText(label);
          await expect(page.locator(`header a[href="${href}"]`)).toHaveCount(0);
          await expect(panel(page).locator(`a[href="${href}"]`)).toHaveCount(0);
        }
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

/**
 * La ventana apaisada se fija al **crear** el contexto, no con `setViewportSize` despues. Al
 * redimensionar desde 1280x900, Chrome sin ventana pierde los giros de rueda dados por debajo
 * de y=260 en cerca de la mitad de las paginas (el evento llega, nada se desplaza). Medido
 * tambien en una pagina estatica sin nada de la aplicacion; creando el contexto a 667x375,
 * ninguna perdida. Es un artefacto de la emulacion.
 */
test.describe('menu in a short window', () => {
  test.use({ locale: 'es', viewport: { width: 667, height: 375 } });

  test('in a 667x375 window it scrolls to its last link while the page stays put', async ({
    page,
  }) => {
    const failures = await open(page, 667, 375);
    await openMenu(page);

    const box = (await panel(page).boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(375);
    const last = panel(page).locator('a[href="/contacto"]');
    await expect(last).not.toBeInViewport();

    await page.mouse.move(300, 300);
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
});

test.describe('menu', () => {
  test.use({ locale: 'es' });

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
    await expect(page.getByTestId('menu-backdrop')).toHaveCount(0);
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

    await expect(page.getByTestId('menu-backdrop')).toHaveCount(0);

    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
    await page.mouse.move(200, 500);
    await page.mouse.wheel(0, 600);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(0);
    expect(failures).toEqual([]);
  });

  test('keyboard focus never lands on the layer, in either direction', async ({ page }) => {
    const failures = await open(page, 390, 844);
    for (const key of ['Tab', 'Shift+Tab']) {
      await openMenu(page);
      const seen: string[] = [];
      for (let i = 0; i < 25 && (await panel(page).count()); i++) {
        await page.keyboard.press(key);
        seen.push(
          await page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? ''),
        );
      }
      expect(seen, key).not.toContain('menu-backdrop');
      // Hacia delante el foco sale de la cabecera y el menu se pliega; hacia atras tambien
      // acaba saliendo del documento o se queda en la cabecera, y Esc lo cierra.
      if (await panel(page).count()) await page.keyboard.press('Escape');
      await expect(page.getByTestId('menu-backdrop')).toHaveCount(0);
      expect(await scrollLock(page)).toBe('');
    }
    expect(failures).toEqual([]);
  });

  test('a press on the layer with focus in the menu closes it only on release', async ({
    page,
  }) => {
    const failures = await open(page, 390, 844);
    await openMenu(page);
    await panel(page).locator('a').first().focus();

    await page.mouse.move(200, 820);
    await page.mouse.down();
    await page.waitForTimeout(200);
    await expect(panel(page)).toBeVisible();
    expect(await scrollLock(page)).toBe('hidden');
    await page.mouse.up();

    await expect(panel(page)).toHaveCount(0);
    await expect(page.getByTestId('menu-backdrop')).toHaveCount(0);
    expect(await scrollLock(page)).toBe('');
    // Y no queda estado a medias: la siguiente pulsacion del control lo abre de nuevo.
    await openMenu(page);
    expect(failures).toEqual([]);
  });

  test('the language switcher and the brand of the header work over the layer', async ({
    page,
  }) => {
    const failures = await open(page, 768, 900, '/contacto');
    await openMenu(page);
    await visibleSwitchers(page)
      .getByRole('button', { name: /cambiar a ingl|switch to english/i })
      .click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByTestId('menu-backdrop')).toHaveCount(0);

    await openMenu(page);
    await page.locator('app-navbar header > div > a').click();
    await expect.poll(() => new URL(page.url()).pathname).toBe('/');
    await expect(page.getByTestId('menu-backdrop')).toHaveCount(0);
    expect(await scrollLock(page)).toBe('');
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

// ───────────────────────────── Verificacion de QA ─────────────────────────────

for (const { locale } of LANGS) {
  test.describe(`header across every width below the bar (${locale})`, () => {
    test.use({ locale });

    // Los anchos sueltos de arriba no dicen nada de los intermedios, que es donde algo se
    // sale primero: se recorre el tramo entero cambiando el tamano de una sola pagina.
    test('nothing leaves its row from 320px to 1279px', async ({ page }) => {
      const failures = await open(page, 320, 800);
      const broken: string[] = [];

      for (let width = 320; width <= 1279; width += width < 700 ? 4 : 16) {
        await page.setViewportSize({ width, height: 800 });
        const m = await measureRow(page);
        const items = [m.brand, ...m.brandParts, ...m.controls];
        const outside = items.some(
          (i) => i.left < 0 || i.right > width || i.top < m.row.top || i.bottom > m.row.bottom,
        );
        const overlap = m.controls.some(
          (c, n) => c.left < (n ? m.controls[n - 1].right : m.brand.right),
        );
        if (outside || overlap || m.links.length > 0) {
          broken.push(`${width}px: fuera=${outside} pisa=${overlap} enlaces=${m.links.length}`);
        }
      }

      expect(broken).toEqual([]);
      expect(failures).toEqual([]);
    });
  });
}

test.describe('menu, after the cart panel and without scripts', () => {
  test.use({ locale: 'es' });

  test('after opening the cart from an open menu and closing it, nothing stays locked', async ({
    page,
  }) => {
    const failures = await open(page, 390, 844);
    await openMenu(page);
    await page.locator('app-navbar button[aria-label^="Cesta"]').click();
    const drawer = page.locator('app-cart-drawer dialog');
    await expect(drawer).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);

    expect(await scrollLock(page)).toBe('');
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
    await page.mouse.move(200, 500);
    await page.mouse.wheel(0, 600);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(0);
    // Y el menu vuelve a abrirse y a cerrarse como la primera vez.
    await openMenu(page);
    expect(await scrollLock(page)).toBe('hidden');
    await page.keyboard.press('Escape');
    await expect(panel(page)).toHaveCount(0);
    expect(await scrollLock(page)).toBe('');
    expect(failures).toEqual([]);
  });

  test('the server sends the menu folded and the page unlocked', async ({ request }) => {
    for (const route of ROUTES) {
      const html = await (await request.get(route.path)).text();

      // Plegado, el panel no existe: el control no apunta a un id que no esta en el DOM.
      expect(html, route.path).not.toContain('aria-controls');
      expect(html, route.path).toContain('aria-expanded="false"');
      expect(html, route.path).not.toContain('id="navbar-mobile-menu"');
      expect(html, route.path).not.toContain('menu-backdrop');
      expect(html.match(/<html[^>]*>/)![0], route.path).not.toContain('overflow');
    }
  });
});

/** Gesto de arrastre real (no `scrollTop`): pasa por la entrada tactil del navegador. */
async function swipeUp(page: Page, x: number, y: number): Promise<void> {
  const session = await page.context().newCDPSession(page);
  await session.send('Input.synthesizeScrollGesture', {
    x,
    y,
    yDistance: -250,
    gestureSourceType: 'touch',
    speed: 1200,
  });
  await session.detach();
}

test.describe('menu with a finger', () => {
  test.use({ locale: 'es', hasTouch: true, isMobile: true });

  test('a tap outside the header closes it and frees the page', async ({ page }) => {
    const failures = await open(page, 390, 844);
    await toggle(page).tap();
    await expect(panel(page)).toBeVisible();

    await page.touchscreen.tap(5, 830);

    await expect(panel(page)).toHaveCount(0);
    expect(await scrollLock(page)).toBe('');
    expect(failures).toEqual([]);
  });
});

/**
 * Desplaza la portada hasta dejar el enlace del mosaico a `/joyeria` bajo el punto `(x, y)`,
 * que con el menu desplegado queda por debajo de su panel.
 */
async function linkUnder(page: Page, y: number): Promise<{ x: number; y: number }> {
  const link = page.locator('app-category-tabs a[href="/joyeria"]');
  await link.evaluate((el, target) => {
    const box = el.getBoundingClientRect();
    window.scrollBy({ top: box.top + box.height / 2 - target, behavior: 'instant' });
  }, y);
  const x = page.viewportSize()!.width / 2;
  const hit = () =>
    page.evaluate(
      ([px, py]) => document.elementFromPoint(px, py)?.closest('a')?.getAttribute('href'),
      [x, y],
    );
  await expect.poll(hit).toBe('/joyeria');
  return { x, y };
}

for (const [width, height, y] of [
  [390, 844, 750],
  [768, 900, 800],
] as const) {
  test.describe(`tap outside the open menu at ${width}px`, () => {
    test.use({ locale: 'es', hasTouch: true, isMobile: true, viewport: { width, height } });

    for (const input of ['touch', 'mouse'] as const) {
      test(`a ${input} press over a link only closes the menu`, async ({ page }) => {
        const failures = await open(page, width, height);
        const point = await linkUnder(page, y);
        const before = await scrollY(page);
        await toggle(page).tap();
        await expect(panel(page)).toBeVisible();
        const box = (await panel(page).boundingBox())!;
        expect(box.y + box.height, 'el punto queda bajo el panel').toBeLessThan(point.y);

        if (input === 'touch') await page.touchscreen.tap(point.x, point.y);
        else await page.mouse.click(point.x, point.y);

        await expect(panel(page)).toHaveCount(0);
        await expect(page.getByTestId('menu-backdrop')).toHaveCount(0);
        await page.waitForTimeout(500);
        expect(new URL(page.url()).pathname).toBe('/');
        expect(await scrollY(page)).toBe(before);
        expect(await scrollLock(page)).toBe('');
        expect(failures).toEqual([]);
      });
    }

    test('a swipe on the layer does not scroll the page, and the header stays operable', async ({
      page,
    }) => {
      const failures = await open(page, width, height);
      await linkUnder(page, y);
      const before = await scrollY(page);
      await toggle(page).tap();
      await expect(panel(page)).toBeVisible();

      await swipeUp(page, width / 2, y);
      await page.waitForTimeout(300);

      expect(await scrollY(page)).toBe(before);
      await expect(panel(page)).toBeVisible();
      await toggle(page).tap();
      await expect(panel(page)).toHaveCount(0);
      expect(failures).toEqual([]);
    });
  });
}

test.describe('menu with a finger in a short screen', () => {
  // El tamano, al crear el contexto (ver «menu in a short window»).
  test.use({ locale: 'es', hasTouch: true, isMobile: true, viewport: { width: 667, height: 375 } });

  test('in a 667x375 screen a swipe reaches the last link and the page stays put', async ({
    page,
  }) => {
    const failures = await open(page, 667, 375);
    await toggle(page).tap();
    await expect(panel(page)).toBeVisible();
    const last = panel(page).locator('a[href="/contacto"]');
    await expect(last).not.toBeInViewport();

    await swipeUp(page, 300, 300);
    await swipeUp(page, 300, 300);

    await expect(last).toBeInViewport({ ratio: 1 });
    await swipeUp(page, 300, 300);
    await page.waitForTimeout(300);
    expect(await scrollY(page)).toBe(0);
    await last.tap();
    await expect(page).toHaveURL(/\/contacto$/);
    await expect(panel(page)).toHaveCount(0);
    expect(await scrollLock(page)).toBe('');
    expect(failures).toEqual([]);
  });
});

/**
 * Change `seo-a11y-polish`, seccion 2: pagina actual en cabecera y pie, y foco al cerrar el
 * menu por Atras.
 */
test.describe('current page and focus (seo-a11y-polish)', () => {
  test.beforeEach(async ({ page }) => {
    await stubVercelInsights(page);
  });

  test('header and footer mark the current page with aria-current, and only it', async ({
    page,
  }) => {
    const failures = await open(page, 1440, 900, '/stock');

    const header = page.locator('app-navbar header nav a[aria-current="page"]');
    const footer = page.locator('app-footer a[aria-current="page"]');
    await expect(header).toHaveCount(1);
    await expect(header).toHaveAttribute('href', '/stock');
    await expect(footer).toHaveCount(1);
    await expect(footer).toHaveAttribute('href', '/stock');

    await page.locator('app-footer a[href="/talleres"]').click();
    await expect.poll(() => new URL(page.url()).pathname).toBe('/talleres');
    await expect(footer).toHaveAttribute('href', '/talleres');
    await expect(footer).toHaveCount(1);
    await expect(header).toHaveCount(0);

    await open(page, 1440, 900, '/');
    await expect(footer).toHaveCount(0);
    await expect(page.locator('app-navbar header nav a[aria-current="page"]')).toHaveAttribute(
      'href',
      '/',
    );
    expect(failures).toEqual([]);
  });

  test('the footer underlines the current page like the header does', async ({ page }) => {
    const failures = await open(page, 1440, 900, '/stock');

    const underline = (selector: string) =>
      page.locator(selector).evaluate((el) => getComputedStyle(el).textDecorationLine);

    expect(await underline('app-footer a[href="/stock"]')).toBe('underline');
    expect(await underline('app-footer a[href="/cuidados"]')).toBe('none');
    expect(await underline('app-navbar header nav a[href="/stock"]')).toBe('underline');
    expect(failures).toEqual([]);
  });

  test('Back with the focus inside the menu gives it to its control; elsewhere it does not', async ({
    page,
  }) => {
    const failures = await open(page, 390, 844, '/stock');
    await page.locator('app-footer a[href="/talleres"]').click();
    await expect.poll(() => new URL(page.url()).pathname).toBe('/talleres');

    // Foco dentro del menu.
    await openMenu(page);
    await panel(page).locator('a').first().focus();
    await page.goBack();
    await expect.poll(() => new URL(page.url()).pathname).toBe('/stock');
    await expect(panel(page)).toHaveCount(0);
    await expect(toggle(page)).toBeFocused();

    // Foco en otro control fuera de la cabecera: no se le quita.
    await page.goForward();
    await expect.poll(() => new URL(page.url()).pathname).toBe('/talleres');
    await openMenu(page);
    const other = page.locator('app-footer a[href="/stock"]');
    await other.focus();
    await page.goBack();
    await expect.poll(() => new URL(page.url()).pathname).toBe('/stock');
    await expect(panel(page)).toHaveCount(0);
    await expect(toggle(page)).not.toBeFocused();
    expect(failures).toEqual([]);
  });

  test('aria-controls appears only while the menu is open', async ({ page }) => {
    const failures = await open(page, 390, 844);
    await expect(toggle(page)).not.toHaveAttribute('aria-controls', /.+/);
    await openMenu(page);
    await expect(toggle(page)).toHaveAttribute('aria-controls', 'navbar-mobile-menu');
    await page.keyboard.press('Escape');
    await expect(toggle(page)).not.toHaveAttribute('aria-controls', /.+/);
    expect(failures).toEqual([]);
  });
});

/**
 * Tarea 5.1 de `seo-a11y-polish`: pulsar fuera del menu con un puntero real (raton y tactil).
 * El foco vuelve al boton si estaba dentro del menu; si la visitante iba a otro control, no
 * se le quita.
 */
test.describe('pressing outside the open menu and the focus (seo-a11y-polish)', () => {
  test.beforeEach(async ({ page }) => {
    await stubVercelInsights(page);
  });

  test('a mouse click on the layer returns the focus to the control when it was inside', async ({
    page,
  }) => {
    const failures = await open(page, 390, 844, '/stock');
    await openMenu(page);
    await panel(page).locator('a').first().focus();
    await expect(panel(page).locator('a').first()).toBeFocused();
    const box = (await page.getByTestId('menu-backdrop').boundingBox())!;
    await page.mouse.click(box.width / 2, box.height - 20);
    await expect(panel(page)).toHaveCount(0);
    await expect(toggle(page)).toBeFocused();
    expect(failures).toEqual([]);
  });

  test('moving the focus to another control closes the menu without taking the focus back', async ({
    page,
  }) => {
    const failures = await open(page, 390, 844, '/stock');
    await openMenu(page);
    const other = page.locator('app-footer a[href="/talleres"]');
    await other.focus();
    await expect(panel(page)).toHaveCount(0);
    await expect(other).toBeFocused();
    await expect(toggle(page)).not.toBeFocused();
    expect(failures).toEqual([]);
  });
});
