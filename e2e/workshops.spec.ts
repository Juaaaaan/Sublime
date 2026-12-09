import { expect, test, type ConsoleMessage, type Page } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/**
 * Pruebas de navegador de `/talleres`: lo que Karma no puede ver. Un `KeyboardEvent` sintetico
 * no es de confianza: solo una pulsacion real prueba que Intro en un campo de una linea abre
 * WhatsApp, que Intro en un boton lleva el foco al desplegable y que Tab recorre la pagina en
 * el orden del documento.
 *
 * Playwright navega con `Accept-Language: en-US`, asi que la pagina sale en ingles: por eso se
 * localiza por `id` y no por el rotulo.
 */

const VALID = {
  people: '6',
  name: 'Ana & Pepe #1',
  notes: 'Fin de semana, ¿vale?\nGracias & hasta pronto',
};

const ID = {
  workshop: '#workshop-field-workshop',
  mode: '#workshop-field-mode',
  people: '#workshop-field-people',
  name: '#workshop-field-name',
  notes: '#workshop-field-notes',
};

async function fillValid(page: Page): Promise<void> {
  await page.locator(ID.workshop).selectOption('uv-resin');
  await page.locator(ID.mode).selectOption('home');
  await page.locator(ID.people).fill(VALID.people);
  await page.locator(ID.name).fill(VALID.name);
  await page.locator(ID.notes).fill(VALID.notes);
}

/** `wa.me` no se visita de verdad: se responde con una pagina vacia y se anota la URL. */
async function stubWhatsApp(page: Page): Promise<string[]> {
  const requested: string[] = [];
  await page.context().route('https://wa.me/**', (route) => {
    requested.push(route.request().url());
    return route.fulfill({ status: 200, contentType: 'text/html', body: '<p>wa.me</p>' });
  });
  return requested;
}

test.beforeEach(async ({ page }) => {
  await stubVercelInsights(page);
});

test('the privacy link under the data line is a 44px target and opens the privacy policy', async ({
  page,
}) => {
  await page.goto('/talleres', { waitUntil: 'networkidle' });

  const link = page.locator('#reserva [aria-live="polite"] a[href="/politica-de-privacidad"]');
  await expect(link).toBeVisible();
  expect((await link.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);

  await link.click();
  await expect(page).toHaveURL(/\/politica-de-privacidad$/);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText(/privacy policy/i);
});

test.describe('sending (5.3)', () => {
  test('Enter in a single-line field opens WhatsApp with the data', async ({ page, context }) => {
    const requested = await stubWhatsApp(page);
    await page.goto('/talleres', { waitUntil: 'networkidle' });
    await fillValid(page);

    const popupOpened = context.waitForEvent('page');
    await page.locator(ID.name).press('Enter');
    const popup = await popupOpened;
    await popup.waitForURL(/^https:\/\/wa\.me\//);

    const url = new URL(popup.url());
    const text = url.searchParams.get('text') ?? '';
    expect(url.pathname, 'el numero no sale de la configuracion').toMatch(/^\/\d{9,15}$/);
    expect(text).toContain('UV resin jewellery');
    expect(text).toContain('At your home');
    expect(text).toContain(`${VALID.people}`);
    expect(text).toContain(VALID.name);
    // El `&`, la `#`, el acento y el salto de linea sobreviven al viaje por la URL.
    expect(text).toContain(VALID.notes);
    expect(text).not.toMatch(/@/);
    expect(requested, 'la ventana abierta no pidio la URL de WhatsApp').toHaveLength(1);

    await expect(page.locator(ID.name)).toHaveValue(VALID.name);
    await expect(
      page.locator('#reserva [aria-live="polite"] a[href^="https://wa.me"]'),
    ).toHaveAttribute('href', popup.url());
  });

  test('Enter with the name empty opens nothing and leaves the focus on the name', async ({
    page,
    context,
  }) => {
    const requested = await stubWhatsApp(page);
    await page.goto('/talleres', { waitUntil: 'networkidle' });
    await fillValid(page);
    await page.locator(ID.name).fill('');

    let opened = false;
    context.on('page', () => (opened = true));
    await page.locator(ID.name).press('Enter');
    await page.waitForTimeout(400);

    expect(opened, 'se abrio una ventana con el formulario invalido').toBe(false);
    expect(requested).toHaveLength(0);
    await expect(page.locator(ID.name)).toBeFocused();
    await expect(page.locator('#workshop-field-name-message')).toBeVisible();
  });
});

/** Quien tiene el foco, descrito por su rol y su nombre, y si dibuja un contorno. */
async function stop(page: Page): Promise<{ label: string; outline: number }> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const cs = getComputedStyle(el);
    const outline = cs.outlineStyle === 'none' ? 0 : parseFloat(cs.outlineWidth);
    const label =
      el.id || el.getAttribute('aria-label') || (el.textContent ?? '').trim().slice(0, 40);
    return { label: `${el.tagName.toLowerCase()}:${label}`, outline };
  });
}

test.describe('keyboard (5.4)', () => {
  test('Tab walks the page in document order and every stop draws an outline', async ({ page }) => {
    await page.goto('/talleres', { waitUntil: 'networkidle' });
    await page.locator('app-home-band button').focus();

    const stops = [await stop(page)];
    for (let i = 0; i < 16; i++) {
      await page.keyboard.press('Tab');
      stops.push(await stop(page));
    }
    console.log(stops.map((s) => `${s.outline}px ${s.label}`).join('\n'));

    const labels = stops.map((s) => s.label);
    expect(labels[0]).toMatch(/^button:Ask for a proposal/);
    expect(labels.slice(1, 4).every((l) => l.startsWith('button:Book or ask about dates'))).toBe(
      true,
    );
    expect(labels.slice(4, 6)).toEqual([
      expect.stringMatching(/^a:Direct WhatsApp/),
      expect.stringMatching(/^a:Write to us by email/),
    ]);
    expect(labels.slice(6, 11)).toEqual([
      'select:workshop-field-workshop',
      'select:workshop-field-mode',
      'input:workshop-field-people',
      'input:workshop-field-name',
      'textarea:workshop-field-notes',
    ]);
    expect(labels[11]).toMatch(/^button:Open WhatsApp with my request/);
    expect(labels[12]).toMatch(/^a:Privacy policy/);
    expect(labels.slice(13, 16).every((l) => l.startsWith('summary:'))).toBe(true);
    for (const s of stops) expect(s.outline, `${s.label} sin contorno`).toBeGreaterThanOrEqual(2);
    expect(await page.locator('[tabindex]:not([tabindex="0"]):not([tabindex="-1"])').count()).toBe(
      0,
    );
  });

  test('Enter and Space open and close every question', async ({ page }) => {
    await page.goto('/talleres', { waitUntil: 'networkidle' });
    const summaries = page.locator('app-faq summary');
    const details = page.locator('app-faq details');
    await expect(details.nth(0)).toHaveAttribute('open', '');

    for (let i = 0; i < 3; i++) {
      await summaries.nth(i).focus();
      const before = await details.nth(i).evaluate((d: HTMLDetailsElement) => d.open);
      await page.keyboard.press('Enter');
      expect(await details.nth(i).evaluate((d: HTMLDetailsElement) => d.open)).toBe(!before);
      await page.keyboard.press('Space');
      expect(await details.nth(i).evaluate((d: HTMLDetailsElement) => d.open)).toBe(before);
    }
  });

  test('Enter on a card button moves the focus to the workshop dropdown, preselected', async ({
    page,
  }) => {
    await page.goto('/talleres', { waitUntil: 'networkidle' });
    const buttons = page.locator('app-workshop-card button');
    for (const [i, value] of ['wire', 'uv-resin', 'totes'].entries()) {
      await buttons.nth(i).focus();
      await page.keyboard.press('Enter');
      await expect(page.locator(ID.workshop)).toBeFocused();
      await expect(page.locator(ID.workshop)).toHaveValue(value);
    }
    await page.locator('app-home-band button').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator(ID.workshop)).toHaveValue('custom');
    await expect(page.locator(ID.mode)).toHaveValue('home');
    await expect(page.locator(ID.workshop)).toBeFocused();
  });

  test('after sending, the open-again link is reachable with Tab from the submit button', async ({
    page,
    context,
  }) => {
    await stubWhatsApp(page);
    await page.goto('/talleres', { waitUntil: 'networkidle' });
    await fillValid(page);
    const popupOpened = context.waitForEvent('page');
    await page.locator(ID.name).press('Enter');
    await (await popupOpened).close();

    await page.locator('#reserva form app-button button').focus();
    await page.keyboard.press('Tab');
    expect((await stop(page)).label).toMatch(/^a:Privacy policy/);
    await page.keyboard.press('Tab');
    expect((await stop(page)).label).toMatch(/^a:Open WhatsApp again/);
  });
});

/** Hidratacion: solo existe en un build de desarrollo (`npm run build:dev`). */
test.describe('hydration (5.2)', () => {
  const CODES = ['NG0500', 'NG0501', 'NG0502', 'NG0503', 'NG0504', 'NG0505', 'NG0506'];

  test('@dev /talleres hydrates with no mismatch in its three views', async ({ page }) => {
    const messages: string[] = [];
    page.on('console', (m: ConsoleMessage) => messages.push(m.text()));
    await stubWhatsApp(page);

    await page.goto('/talleres', { waitUntil: 'networkidle' });
    expect(
      messages.some((m) => m.includes('Angular is running in development mode')),
      'necesita `npm run build:dev`',
    ).toBe(true);
    const mismatches = () => messages.filter((m) => CODES.some((c) => m.includes(c)));
    expect(mismatches(), 'recien cargada').toEqual([]);

    await page.locator('app-workshop-card button').nth(1).click();
    await expect(page.locator(ID.workshop)).toHaveValue('uv-resin');
    expect(mismatches(), 'tras reservar desde una tarjeta').toEqual([]);

    await page.locator('#reserva form app-button button').click();
    await expect(page.locator('#workshop-field-mode-message')).toBeVisible();
    expect(mismatches(), 'tras un envio con error').toEqual([]);
  });

  test('/talleres loads without console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/talleres', { waitUntil: 'networkidle' });
    expect(errors).toEqual([]);
  });
});
