import { expect, test, type Page } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/**
 * Tarea 4.2 del change `cart-whatsapp-checkout`: el recorrido de la cesta en un navegador.
 *
 * Todo lo remoto se intercepta: `rest/v1` devuelve datos propios (guardian de
 * `catalog-data-model`) y `wa.me` nunca se llega a abrir de verdad.
 */

test.use({ locale: 'es-ES' });

function product(id: string, name: string, price: number) {
  return {
    id,
    name,
    slug: id,
    description: '',
    price,
    is_customizable: false,
    badge: null,
    category: { name: 'Pendientes', slug: 'pendientes' },
    collection: null,
    images: [],
  };
}

const IN_STOCK = product('test-stock', 'Pendientes «Brumá» de prueba', 20.5);
const MADE = product('test-made', 'Colgante de prueba con un nombre bastante largo & flor', 3.99);

/** Dos unidades de la misma pieza en stock. */
const UNITS = [1, 2].map((n) => ({ id: `unit-${n}`, status: 'available', product: IN_STOCK }));

async function serve(page: Page): Promise<void> {
  await stubVercelInsights(page);
  const json = (body: unknown) => ({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
  await page.route('**/rest/v1/**', (route) => {
    const url = route.request().url();
    if (route.request().method() !== 'GET') return route.abort();
    if (url.includes('/stock_items')) return route.fulfill(json(UNITS));
    if (url.includes('/categories')) {
      return route.fulfill(json([{ name: 'Pendientes', slug: 'pendientes', sort_order: 1 }]));
    }
    return route.fulfill(json([IN_STOCK, MADE]));
  });
  await page.context().route('https://wa.me/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<p>WhatsApp interceptado</p>',
    }),
  );
}

function watch(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

const cartButton = (page: Page) => page.locator('app-navbar button[aria-label^="Cesta"]');
const spaced = (value: string | null) => (value ?? '').replace(/ /g, ' ');

async function seed(page: Page, shipping = 'mainland'): Promise<void> {
  const lines = [
    { product: IN_STOCK, quantity: 2, max: 2, source: 'stock' },
    { product: MADE, quantity: 1, max: 10, source: 'catalogue' },
  ];
  await page.addInitScript((data) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('sublime.cart.v1', data);
      sessionStorage.setItem('seeded', '1');
    }
  }, JSON.stringify({ lines, shipping }));
}

test('add, reload, change the delivery and open the order on WhatsApp', async ({ page }) => {
  await serve(page);
  const errors = watch(page);

  await page.goto('/stock', { waitUntil: 'networkidle' });
  const add = page.locator('app-product-card').first().getByRole('button', { name: /Añadir a la cesta/ });
  await add.click();
  await add.click();
  await add.click();
  await expect(page.getByTestId('cart-feedback')).toHaveText(
    `No quedan más unidades de «${IN_STOCK.name}». Llevas 2.`,
  );
  await expect(add).toBeFocused();
  await expect(cartButton(page)).toHaveAttribute('aria-label', 'Cesta, 2 piezas');

  await page.goto('/joyeria', { waitUntil: 'networkidle' });
  await page.locator('app-jewelry-card').nth(1).getByRole('button', { name: /Añadir a la cesta/ }).click();
  await expect(cartButton(page)).toHaveAttribute('aria-label', 'Cesta, 3 piezas');

  await page.reload({ waitUntil: 'networkidle' });
  await expect(cartButton(page)).toHaveAttribute('aria-label', 'Cesta, 3 piezas');

  await cartButton(page).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Ver la cesta y pedir' }).click();
  await page.waitForURL((url) => url.pathname === '/carrito');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page).toHaveTitle('Tu cesta | Sublime');
  await expect(page.locator('app-cart-line')).toHaveCount(2);
  expect(spaced(await page.getByTestId('subtotal').textContent()).trim()).toBe('44,99 €');
  expect(spaced(await page.getByTestId('shipping-cost').textContent()).trim()).toBe('3,99 €');
  await expect(page.getByTestId('shipping-notice')).toContainText('Te faltan 0,01');

  await page.getByText('Entrega en mano', { exact: true }).click();
  await expect(page.getByTestId('shipping-cost')).toHaveText('Gratis');
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.getByRole('radio', { name: /Entrega en mano/ })).toBeChecked();
  await expect(page.locator('app-cart-line')).toHaveCount(2);

  const preview = await page.getByTestId('message-preview').textContent();
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByTestId('order-link').click(),
  ]);
  await popup.waitForLoadState();
  const url = new URL(popup.url());
  expect(url.host).toBe('wa.me');
  expect(url.searchParams.get('text')).toBe(preview);
  expect(spaced(preview)).toContain(`• 2 × ${IN_STOCK.name}: 41,00 €`);
  expect(spaced(preview)).toContain('Entrega: Entrega en mano');
  await popup.close();
  await expect(page.locator('app-cart-line'), 'la cesta no se vacia sola').toHaveCount(2);

  await page.getByRole('button', { name: 'Vaciar cesta' }).click();
  await expect(page.getByRole('heading', { name: 'Tu cesta está vacía.' })).toBeFocused();
  await expect(cartButton(page)).toHaveAttribute('aria-label', 'Cesta de la compra');
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(page.locator('app-cart-line')).toHaveCount(2);
  await expect(page.getByRole('heading', { name: /Piezas seleccionadas/ })).toBeFocused();

  expect(errors).toEqual([]);
});

test('/carrito is operable with the keyboard, with visible focus', async ({ page }) => {
  await serve(page);
  await seed(page);
  await page.goto('/carrito', { waitUntil: 'networkidle' });
  await page.locator('app-cart-line').first().waitFor();

  const stops: { name: string; style: string; width: number }[] = [];
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || !el.closest('app-cart')) return null;
      // El radio es `sr-only`: su anillo lo dibuja el circulo que lo sigue.
      const ringed = el.matches('input[type=radio]') ? (el.nextElementSibling as HTMLElement) : el;
      const style = getComputedStyle(ringed);
      const name =
        el.getAttribute('data-testid') ??
        (el.matches('input[type=radio]') ? `radio:${(el as HTMLInputElement).value}` : null) ??
        (el.matches('input') ? 'coupon-field' : null) ??
        el.getAttribute('href') ??
        el.textContent!.trim();
      return { name, style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
    });
    if (stop) stops.push(stop);
    if (stop?.name === '/contacto') break;
  }

  expect(stops.map((s) => s.name)).toEqual([
    '/joyeria',
    'decrease',
    'increase',
    'remove',
    'decrease',
    'increase',
    'remove',
    'clear',
    'radio:mainland',
    'coupon-field',
    'Aplicar cupón',
    'order-link',
    '/envios-y-devoluciones',
    '/contacto',
  ]);
  for (const stop of stops) {
    expect(stop.style, `foco visible en ${stop.name}`).not.toBe('none');
    expect(stop.width, `foco visible en ${stop.name}`).toBeGreaterThanOrEqual(2);
  }

  // Cambiar cantidad y modalidad sin raton.
  await page.locator('app-cart-line').nth(1).getByTestId('increase').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('announcement')).toContainText('cantidad 2.');
  await page.getByRole('radio', { name: /Envío peninsular/ }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: /Entrega en mano/ })).toBeChecked();
  await expect(page.getByTestId('shipping-cost')).toHaveText('Gratis');
});

test('a coupon on a Friday: the preview is what WhatsApp receives, at 320px', async ({ page }) => {
  await serve(page);
  await seed(page);
  const errors = watch(page);
  // Viernes 29 de enero de 2027, mediodia en Madrid.
  await page.clock.setFixedTime(new Date('2027-01-29T11:00:00Z'));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/carrito', { waitUntil: 'networkidle' });

  // La region viva del cupon existe vacia (si no, no se anuncia) y no deja hueco bajo el campo.
  const status = page.getByTestId('coupon');
  await expect(status).toHaveText('');
  await expect(status).not.toHaveCSS('display', 'none');
  await expect(status).toHaveCSS('position', 'absolute');

  const field = page.getByRole('textbox', { name: '¿Tienes un cupón?' });
  await field.fill('nada');
  await field.press('Enter');
  await expect(page.getByRole('alert')).toHaveText('Ese código no existe o no vale hoy.');
  await field.fill(' bienvenida ');
  await field.press('Enter');
  await expect(page.getByTestId('discount')).toContainText('4,50');
  await expect(page.getByTestId('gift-notice')).toContainText('marcapáginas');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
  const short = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('app-cart-coupon :is(button, label, input)'))
      .filter((el) => el.getBoundingClientRect().height < 40)
      .map((el) => el.tagName),
  );
  expect(short).toEqual([]);
  await page.locator('app-cart-totals').screenshot({ path: 'e2e-results/cart-coupon-320.png' });

  const preview = await page.getByTestId('message-preview').textContent();
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByTestId('order-link').click(),
  ]);
  await popup.waitForLoadState();
  expect(new URL(popup.url()).searchParams.get('text')).toBe(preview);
  expect(spaced(preview)).toContain('Cupón BIENVENIDA: -4,50 €');
  expect(spaced(preview)).toContain('marcapáginas de regalo');
  await popup.close();
  expect(errors).toEqual([]);
});

for (const width of [1440, 390, 320]) {
  test(`/carrito at ${width}px does not overflow and keeps 44px controls`, async ({ page }) => {
    await serve(page);
    await seed(page);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/carrito', { waitUntil: 'networkidle' });
    await page.locator('app-cart-line').first().waitFor();

    const measure = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      h1: document.querySelectorAll('h1').length,
      names: Array.from(document.querySelectorAll('app-cart-line h3'), (h) =>
        Math.round(h.parentElement!.getBoundingClientRect().width),
      ),
      short: Array.from(document.querySelectorAll<HTMLElement>('app-cart :is(a, button, label)'))
        .filter((el) => el.getBoundingClientRect().height < 43.5)
        .map((el) => `${el.tagName} ${el.textContent!.trim().slice(0, 30)}`),
    }));

    expect(measure.overflow).toBeLessThanOrEqual(0);
    expect(measure.h1).toBe(1);
    expect(measure.short, 'controles de menos de 44px').toEqual([]);
    for (const name of measure.names) expect(name, 'ancho del nombre').toBeGreaterThanOrEqual(170);
  });
}

for (const route of ['/stock', '/joyeria']) {
  test(`the add notice on ${route} at 390px covers neither the footer nor the focus`, async ({
    page,
  }) => {
    await serve(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route, { waitUntil: 'networkidle' });
    const add = page.getByRole('button', { name: /Añadir a la cesta/ }).last();
    await add.focus();
    await page.keyboard.press('Enter');
    const notice = page.locator('app-cart-notice > div');
    await expect(notice).toContainText('añadida a la cesta');
    await expect(add).toBeFocused();

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect
      .poll(() =>
        page.evaluate(() => {
          const box = document.querySelector('app-cart-notice > div')!.getBoundingClientRect();
          return box.top - document.querySelector('app-footer')!.getBoundingClientRect().bottom;
        }),
      )
      .toBeGreaterThanOrEqual(0);

    await page.keyboard.press('Escape');
    await expect(page.getByTestId('cart-feedback')).toHaveText('');
    await expect(add).toBeFocused();
    expect(await page.evaluate(() => document.body.style.paddingBottom)).toBe('');
  });
}

test.describe('the open menu over the add notice', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('a tap on the notice below the menu only closes the menu', async ({ page }) => {
    await serve(page);
    await page.goto('/joyeria', { waitUntil: 'networkidle' });
    await page
      .getByRole('button', { name: /Añadir a la cesta/ })
      .first()
      .tap();
    const notice = page.locator('app-cart-notice > div');
    await expect(notice).toContainText('añadida a la cesta');
    const toggle = page.locator('app-navbar button[aria-expanded]');
    const menu = page.locator('#navbar-mobile-menu');

    for (const target of [notice.getByRole('link'), notice.getByTestId('dismiss')]) {
      await toggle.tap();
      await expect(menu).toBeVisible();
      const box = (await target.boundingBox())!;
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      expect(
        await page.evaluate(
          ([px, py]) => document.elementFromPoint(px, py)?.getAttribute('data-testid'),
          [x, y],
        ),
      ).toBe('menu-backdrop');

      await page.touchscreen.tap(x, y);

      await expect(menu).toHaveCount(0);
      await page.waitForTimeout(300);
      expect(new URL(page.url()).pathname).toBe('/joyeria');
      await expect(notice).toContainText('añadida a la cesta');
    }

    // Arrastrar sobre la barra fija, bajo la capa, tampoco mueve la pagina.
    await toggle.tap();
    await expect(menu).toBeVisible();
    const before = await page.evaluate(() => window.scrollY);
    const bar = (await notice.boundingBox())!;
    const session = await page.context().newCDPSession(page);
    await session.send('Input.synthesizeScrollGesture', {
      x: bar.x + 40,
      y: bar.y + bar.height / 2,
      yDistance: -250,
      gestureSourceType: 'touch',
      speed: 1200,
    });
    await session.detach();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
    await expect(menu).toBeVisible();
    await page.screenshot({ path: 'e2e-results/menu-over-notice.png' });
  });
});

test('the drawer is a modal dialog: focus inside, Escape and focus return', async ({ page }) => {
  await serve(page);
  await seed(page);
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = watch(page);
  await page.goto('/cuidados', { waitUntil: 'networkidle' });

  await cartButton(page).focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Tu cesta' });
  await expect(dialog).toBeVisible();

  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab');
    const outside = await page.evaluate(() => {
      const el = document.activeElement;
      return el && el !== document.body && !el.closest('dialog') ? el.outerHTML : null;
    });
    expect(outside, 'el foco salio del panel hacia la pagina').toBeNull();
  }

  const fit = await page.evaluate(() => {
    const panel = document.querySelector('dialog')!;
    return {
      overflow: panel.scrollWidth - panel.clientWidth,
      short: Array.from(panel.querySelectorAll<HTMLElement>('a, button'))
        .filter((el) => el.getBoundingClientRect().height < 43.5)
        .map((el) => el.textContent!.trim()),
    };
  });
  expect(fit.overflow).toBeLessThanOrEqual(0);
  expect(fit.short, 'controles de menos de 44px').toEqual([]);

  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toHaveCount(0);
  await expect(cartButton(page)).toBeFocused();

  // Fondo: un clic fuera del panel lo cierra, y la salida se llega a ver.
  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();
  await page.mouse.click(10, 400);
  expect(
    await page.evaluate(() => getComputedStyle(document.querySelector('dialog')!).display),
  ).toBe('block');
  await expect(page.locator('dialog')).toHaveCount(0);

  expect(errors).toEqual([]);
});

for (const reduced of [false, true]) {
  test(`the drawer ${reduced ? 'appears and leaves without sliding' : 'slides in and out'} (reduced motion ${reduced ? 'on' : 'off'})`, async ({
    page,
  }) => {
    await serve(page);
    await seed(page);
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await page.goto('/cuidados', { waitUntil: 'networkidle' });

    const translate = () =>
      page.evaluate(() => {
        const panel = document.querySelector('dialog');
        return panel ? parseFloat(getComputedStyle(panel).translate.split(' ')[0] || '0') : null;
      });

    await cartButton(page).click();
    const dialog = page.getByRole('dialog', { name: 'Tu cesta' });
    await expect(dialog).toBeVisible();
    await expect.poll(translate).toBeLessThanOrEqual(0.5);

    // Muestreador rAF de la salida: `left` del panel frame a frame hasta que desaparece.
    await page.evaluate(() => {
      const w = window as unknown as { __out: number[] };
      w.__out = [];
      const until = performance.now() + 1500;
      const tick = () => {
        const dialog = document.querySelector('dialog');
        const box = dialog?.getBoundingClientRect();
        // Un panel ya oculto mide 0: no es un frame de la animacion.
        if (box && box.width > 0) w.__out.push(box.left);
        if (performance.now() < until) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    const { rest, panelWidth } = await page.evaluate(() => {
      const w = document.querySelector('dialog')!.offsetWidth;
      return { rest: window.innerWidth - w, panelWidth: w };
    });

    await page.keyboard.press('Escape');
    await expect(page.locator('dialog')).toHaveCount(0);
    await page.waitForTimeout(100);
    const out = await page.evaluate(() => (window as unknown as { __out: number[] }).__out);
    if (reduced) {
      // Sin transicion no hay frames intermedios entre el sitio y la salida.
      expect(out.filter((left) => left > rest + 5)).toEqual([]);
    } else {
      expect(out.length, 'el muestreador vio la salida').toBeGreaterThan(2);
      expect(
        out.some((left) => left > rest + 5 && left < rest + panelWidth - 5),
        'algun frame intermedio, deslizando hacia fuera',
      ).toBe(true);
      for (let i = 1; i < out.length; i++) expect(out[i]).toBeGreaterThanOrEqual(out[i - 1] - 0.5);
    }
    await expect(cartButton(page)).toBeFocused();
  });
}

test('unreadable or blocked storage leaves an empty cart and a clean console', async ({ page }) => {
  await serve(page);
  const errors = watch(page);
  await page.addInitScript(() => localStorage.setItem('sublime.cart.v1', '{roto'));
  await page.goto('/carrito', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Tu cesta está vacía.' })).toBeVisible();

  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error('blocked');
    };
    Storage.prototype.setItem = () => {
      throw new Error('blocked');
    };
  });
  await page.goto('/carrito', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Tu cesta está vacía.' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('@dev /carrito with a saved cart hydrates without mismatch warnings', async ({ page }) => {
  await serve(page);
  await seed(page, 'hand');
  const messages: string[] = [];
  page.on('console', (m) => messages.push(m.text()));
  for (const path of ['/carrito', '/stock', '/joyeria']) {
    messages.length = 0;
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(
      messages.some((m) => m.includes('Angular is running in development mode')),
      'ejecuta `npm run build:dev` antes de esta suite',
    ).toBe(true);
    expect(
      messages.filter((m) => /NG050\d/.test(m)),
      `avisos de hidratacion en ${path}`,
    ).toEqual([]);
  }
  await page.goto('/carrito', { waitUntil: 'networkidle' });
  await expect(page.locator('app-cart-line')).toHaveCount(2);
});

test('/carrito asks not to be indexed and the next page does not inherit it', async ({ page }) => {
  await serve(page);
  const robots = page.locator('head meta[name="robots"]');

  await page.goto('/carrito', { waitUntil: 'networkidle' });
  await expect(robots).toHaveAttribute('content', 'noindex');

  await page.locator('a[href="/stock"]:visible').first().click();
  await page.waitForURL((url) => url.pathname === '/stock');
  await expect(robots).toHaveCount(0);
});

/**
 * Tarea 5.1 de `seo-a11y-polish`: la entrada del panel, medida frame a frame. Un muestreador
 * `requestAnimationFrame` registra `left` y `transition-property` del `<dialog>` desde que
 * existe; no hay esperas con `.catch`, y el resultado se compara con numeros.
 */
for (const reduced of [false, true]) {
  test(`the drawer enters ${reduced ? 'in one frame, with no transition' : 'sliding from the right'} (reduced motion ${reduced ? 'on' : 'off'})`, async ({
    page,
  }) => {
    await serve(page);
    await seed(page);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await page.goto('/cuidados', { waitUntil: 'networkidle' });

    await page.evaluate(() => {
      const w = window as unknown as { __frames: { left: number; property: string }[] };
      w.__frames = [];
      const until = performance.now() + 1500;
      const tick = () => {
        const dialog = document.querySelector('dialog');
        if (dialog) {
          w.__frames.push({
            left: dialog.getBoundingClientRect().left,
            property: getComputedStyle(dialog).transitionProperty,
          });
        }
        if (performance.now() < until) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    await cartButton(page).click();
    await expect(page.getByRole('dialog', { name: 'Tu cesta' })).toBeVisible();
    await page.waitForTimeout(1500);

    const { frames, width, innerWidth } = await page.evaluate(() => ({
      frames: (window as unknown as { __frames: { left: number; property: string }[] }).__frames,
      width: document.querySelector('dialog')!.offsetWidth,
      innerWidth: window.innerWidth,
    }));
    const rest = innerWidth - width;
    expect(frames.length, 'el muestreador vio el panel').toBeGreaterThan(5);
    const last = frames[frames.length - 1];
    expect(last.left, 'el panel acaba pegado a la derecha').toBeCloseTo(rest, 0);

    if (reduced) {
      expect(frames.every((f) => f.property === 'none')).toBe(true);
      expect(Math.max(...frames.map((f) => Math.abs(f.left - rest)))).toBeLessThanOrEqual(0.5);
    } else {
      // La hoja del componente no debe pisar la transicion del desplazamiento.
      expect(frames[0].property).toMatch(/translate|transform|all/);
      // Empieza fuera de su sitio, a la derecha, y solo se acerca.
      expect(frames[0].left, 'primer frame desplazado a la derecha').toBeGreaterThan(rest + 50);
      for (let i = 1; i < frames.length; i++) {
        expect(frames[i].left, `frame ${i} no retrocede`).toBeLessThanOrEqual(
          frames[i - 1].left + 0.5,
        );
      }
      expect(frames.some((f) => f.left > rest + 5 && f.left < frames[0].left)).toBe(true);
    }
  });
}
