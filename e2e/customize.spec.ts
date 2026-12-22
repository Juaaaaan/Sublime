import { expect, Page, test } from '@playwright/test';

/**
 * Pruebas de navegador de `/personaliza`: lo que Karma no puede ver. La principal es el
 * recorrido con el teclado de verdad: cada grupo de opciones es una sola parada, se elige con
 * las flechas y el formulario se envia con Intro sobre el boton.
 *
 * Playwright navega con `Accept-Language: en-US`, asi que la pagina sale en ingles: por eso se
 * localiza por `id` y por rol, no por el rotulo.
 */

const IDEA = 'Un colgante & dos pendientes #1\nGracias, ¿cuánto tarda?';

/** `wa.me` no se visita de verdad: se responde con una pagina vacia y se anota la URL. */
async function stubWhatsApp(page: Page): Promise<string[]> {
  const requested: string[] = [];
  await page.context().route('https://wa.me/**', (route) => {
    requested.push(route.request().url());
    return route.fulfill({ status: 200, contentType: 'text/html', body: '<p>wa.me</p>' });
  });
  return requested;
}

async function openCustomize(page: Page): Promise<void> {
  await page.goto('/personaliza', { waitUntil: 'networkidle' });
}

const radio = (page: Page, value: string) => page.locator(`input[type="radio"][value="${value}"]`);

/** Pulsa la flecha y espera a que la seleccion y el foco lleguen al radio esperado. */
async function arrowTo(page: Page, key: string, value: string): Promise<void> {
  await page.keyboard.press(key);
  await expect(radio(page, value)).toBeChecked();
  await expect(radio(page, value)).toBeFocused();
}

test('the privacy link under the data line is a 44px target and opens the privacy policy', async ({
  page,
}) => {
  await openCustomize(page);

  const link = page.locator('[aria-live="polite"] a[href="/politica-de-privacidad"]');
  await expect(link).toBeVisible();
  expect((await link.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);

  await link.click();
  await expect(page).toHaveURL(/\/politica-de-privacidad$/);
  await expect(page.locator('h1')).toHaveText(/privacy policy/i);
});

test('keyboard only: one stop per group, in order, and Enter on the button opens WhatsApp', async ({
  page,
  context,
}) => {
  const requested = await stubWhatsApp(page);
  await openCustomize(page);
  await page.locator('h1').click();

  await page.keyboard.press('Tab');
  await expect(radio(page, 'jewellery')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(radio(page, 'earrings')).toBeFocused();
  await arrowTo(page, 'ArrowRight', 'pendants');
  await page.keyboard.press('Tab');
  await expect(radio(page, 'gold')).toBeFocused();
  await arrowTo(page, 'ArrowRight', 'silver');
  await page.keyboard.press('Tab');
  await expect(radio(page, 'transparent')).toBeFocused();
  await arrowTo(page, 'ArrowRight', 'paleGreen');
  await page.keyboard.press('Tab');
  await expect(page.locator('app-customize button[aria-expanded]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#customize-name')).toBeFocused();
  await page.keyboard.type('Ana');
  await page.keyboard.press('Tab');
  await expect(page.locator('#customize-phone')).toBeFocused();
  await page.keyboard.type('612 345 678');
  await page.keyboard.press('Tab');
  await expect(page.locator('#customize-idea')).toBeFocused();
  await page.locator('#customize-idea').fill(IDEA);
  await page.keyboard.press('Tab');
  await expect(page.locator('button[type="submit"]')).toBeFocused();

  const popupOpened = context.waitForEvent('page');
  await page.keyboard.press('Enter');
  const popup = await popupOpened;
  await popup.waitForURL(/^https:\/\/wa\.me\//);

  const url = new URL(popup.url());
  const text = url.searchParams.get('text') ?? '';
  expect(url.pathname, 'el numero no sale de la configuracion').toMatch(/^\/\d{9,15}$/);
  expect(text).toContain(
    'Category: Jewellery\nPiece: Pendants\nFindings: Silver-tone\nColour: Pale green',
  );
  expect(text).toContain('Name: Ana\nPhone: 612345678');
  expect(text).toContain(IDEA);
  expect(requested, 'la ventana abierta no pidio la URL de WhatsApp').toHaveLength(1);

  // No se vacia el formulario, y tras el boton van la politica, el enlace de reserva y las totes.
  await page.bringToFront();
  await expect(page.locator('#customize-idea')).toHaveValue(IDEA);
  const fallback = page.locator('[aria-live="polite"] a[href^="https://wa.me"]');
  await expect(fallback).toHaveAttribute('href', popup.url());
  await page.keyboard.press('Tab');
  await expect(
    page.locator('[aria-live="polite"] a[href="/politica-de-privacidad"]'),
  ).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(fallback).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('app-customize form a[href="/tote-bags"]')).toBeFocused();
});

test('a folded colour stays checked, in the summary and reachable after folding', async ({
  page,
}) => {
  await openCustomize(page);
  const toggle = page.locator('app-customize button[aria-expanded]');
  const colours = page.locator('[role="radiogroup"]').nth(3).locator('input');
  await expect(colours).toHaveCount(13);

  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(colours).toHaveCount(31);
  await radio(page, 'coffee').check({ force: true });
  await toggle.press('Enter');

  await expect(colours).toHaveCount(14);
  await expect(radio(page, 'coffee')).toBeChecked();
  await expect(page.locator('[data-section="summary"]')).toContainText('Coffee');

  // Es la unica parada del grupo, y las flechas siguen funcionando desde el.
  await toggle.press('Shift+Tab');
  await expect(radio(page, 'coffee')).toBeFocused();
  await arrowTo(page, 'ArrowRight', 'transparent');
  await expect(colours).toHaveCount(13);
});

test('the arrows walk all 31 colours and wrap, checking and focusing each one', async ({
  page,
}) => {
  await openCustomize(page);
  await page.locator('app-customize button[aria-expanded]').click();
  const colours = page.locator('[role="radiogroup"]').nth(3).locator('input');
  await expect(colours).toHaveCount(31);
  const values = await colours.evaluateAll((inputs) =>
    inputs.map((input) => (input as HTMLInputElement).value),
  );
  await radio(page, 'transparent').focus();

  // `gold` es tambien una fornitura: se localiza dentro del grupo del color.
  const press = async (key: string, value: string) => {
    await page.keyboard.press(key);
    const colour = colours.and(page.locator(`[value="${value}"]`));
    await expect(colour).toBeChecked();
    await expect(colour).toBeFocused();
  };
  for (const value of [...values.slice(1), values[0]]) {
    await press('ArrowRight', value);
  }
  await press('ArrowLeft', values[30]);
  await expect(page.locator('[data-section="summary"]')).toContainText('Carbon black');
});

test('a missing name opens nothing and takes the focus to the name', async ({ page, context }) => {
  const requested = await stubWhatsApp(page);
  await openCustomize(page);

  await page.locator('button[type="submit"]').press('Enter');

  await expect(page.locator('#customize-name')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#customize-name')).toBeFocused();
  // Se deja pasar un margen para que una ventana, si se fuera a abrir, llegara a abrirse.
  await page.waitForTimeout(500);
  expect(context.pages(), 'se abrio una ventana con el formulario invalido').toHaveLength(1);
  expect(requested).toHaveLength(0);
});

test('Enter inside the text area writes a line break and opens nothing', async ({
  page,
  context,
}) => {
  const requested = await stubWhatsApp(page);
  await openCustomize(page);

  await page.locator('#customize-idea').click();
  await page.keyboard.type('primera');
  await page.keyboard.press('Enter');
  await page.keyboard.type('segunda');

  await expect(page.locator('#customize-idea')).toHaveValue('primera\nsegunda');
  await page.waitForTimeout(500);
  expect(context.pages(), 'Intro en el area de texto abrio una ventana').toHaveLength(1);
  expect(requested).toHaveLength(0);
});

test('sending requests nothing but WhatsApp and writes nothing to the browser', async ({
  page,
  context,
}) => {
  await stubWhatsApp(page);
  await openCustomize(page);
  await page.locator('#customize-name').fill('Ana');
  const stored = () =>
    page.evaluate(() =>
      JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]),
    );
  const before = await stored();
  const requests: string[] = [];
  context.on('request', (request) => requests.push(new URL(request.url()).hostname));

  const popupOpened = context.waitForEvent('page');
  await page.locator('button[type="submit"]').click();
  await (await popupOpened).waitForURL(/^https:\/\/wa\.me\//);

  expect(requests).toEqual(['wa.me']);
  expect(await stored()).toBe(before);
});

test('on a phone the panel scrolls into view after sending and the focus stays on the button', async ({
  page,
}) => {
  await stubWhatsApp(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await openCustomize(page);

  await page.locator('#customize-name').fill('Ana');
  await page.locator('button[type="submit"]').focus();
  // El boton queda pegado al borde inferior: lo que se inserte debajo nace fuera de pantalla.
  await page.locator('button[type="submit"]').evaluate((b) => b.scrollIntoView({ block: 'end' }));
  await page.keyboard.press('Enter');

  const panel = page.locator('#customize-sent');
  await expect(panel).toBeVisible();
  await expect(panel).toBeInViewport();
  await expect(page.locator('button[type="submit"]')).toBeFocused();
});

test('at 320px nothing overflows, not even with every colour shown', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await openCustomize(page);
  await page.locator('app-customize button[aria-expanded]').click();
  await expect(page.locator('input[value="carbonBlack"]')).toHaveCount(1);

  const found = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    // Textos que se salen de la caja de su opcion.
    options: Array.from(document.querySelectorAll('app-customize input[type="radio"] + span'))
      .filter((box) => {
        const outer = box.getBoundingClientRect();
        return Array.from(box.querySelectorAll('span')).some((child) => {
          const inner = child.getBoundingClientRect();
          return inner.left < outer.left - 0.5 || inner.right > outer.right + 0.5;
        });
      })
      .map((box) => box.textContent?.trim()),
    small: Array.from(document.querySelectorAll('app-customize input[type="radio"] + span')).filter(
      (box) => {
        const { width, height } = box.getBoundingClientRect();
        return width < 44 || height < 44;
      },
    ).length,
  }));

  expect(found).toEqual({ page: 0, options: [], small: 0 });
});

for (const viewport of [
  { width: 375, height: 667 },
  { width: 1280, height: 720 },
]) {
  test(`at ${viewport.width}px the colour toggle stays visible below the header`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await openCustomize(page);
    const toggle = page.locator('app-customize button[aria-expanded]');
    await toggle.focus();

    // Desplegar lo empuja hacia abajo; plegar, por encima de la pantalla.
    for (const expanded of ['true', 'false', 'true', 'false']) {
      await page.keyboard.press('Enter');
      await expect(toggle).toHaveAttribute('aria-expanded', expanded);
      await expect(toggle).toBeFocused();
      // 4px del anillo de foco (2px de grosor y 2px de separacion) a cada lado.
      await expect
        .poll(() =>
          toggle.evaluate((button) => {
            const box = button.getBoundingClientRect();
            const header = document.querySelector('header')!.getBoundingClientRect().bottom;
            return box.top - 4 >= header && box.bottom + 4 <= window.innerHeight;
          }),
        )
        .toBe(true);
    }
  });
}

test('in forced colours the checked option has a thicker border and the dots keep their fill', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await openCustomize(page);
  const box = (value: string) => page.locator(`input[value="${value}"] + span`);

  // Una tarjeta (categoria) y una muestra (fornitura), marcadas y sin marcar.
  for (const [checked, other] of [
    ['jewellery', 'accessories'],
    ['gold', 'silver'],
  ]) {
    await expect(box(checked)).toHaveCSS('border-top-width', '4px');
    await expect(box(other)).toHaveCSS('border-top-width', '1px');
  }

  const dot = box('gold').locator('[aria-hidden="true"]');
  await expect(dot).toHaveCSS('forced-color-adjust', 'none');
  expect(await dot.evaluate((d) => getComputedStyle(d).backgroundColor)).not.toBe(
    await box('gold').evaluate((b) => getComputedStyle(b).backgroundColor),
  );

  // El foco sigue siendo un contorno aparte del borde.
  await radio(page, 'jewellery').focus();
  await expect(box('jewellery')).toHaveCSS('outline-style', 'solid');
  await expect(box('jewellery')).toHaveCSS('outline-width', '2px');
});
