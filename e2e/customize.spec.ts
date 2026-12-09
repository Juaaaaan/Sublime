import { expect, Page, test } from '@playwright/test';

/**
 * Pruebas de navegador de `/personaliza`: lo que Karma no puede ver. La principal es el envio
 * con el teclado de verdad: en un `<textarea>` Intro escribe un salto de linea y NO envia, asi
 * que el formulario solo se envia con el foco en el boton (Tab hasta el y Intro). Un
 * `KeyboardEvent` sintetico no es de confianza y no dispara el envio implicito del navegador.
 *
 * Playwright navega con `Accept-Language: en-US`, asi que la pagina sale en ingles: por eso se
 * localiza por `id` y por rol, no por el rotulo.
 */

const DESCRIPTION = 'Un colgante & dos pendientes #1\nGracias, ¿cuánto tarda?';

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

/** Un clic en el titulo (no enfocable) fija el punto de partida: el siguiente Tab cae en el grupo. */
async function startAtTheTop(page: Page): Promise<void> {
  await page.locator('h1').click();
}

/** Elige «Tote bags» con las flechas, desde el radio marcado de entrada. */
async function chooseTotesWithArrows(page: Page): Promise<void> {
  await page.keyboard.press('Tab');
  await expect(page.locator('input[type="radio"][value="jewellery"]')).toBeFocused();
  // Cada flecha se espera: el valor vuelve al grupo por una senal y se pinta en el siguiente
  // ciclo de deteccion, asi que dos pulsaciones sin pausa parten las dos del mismo radio.
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('input[type="radio"][value="accessories"]')).toBeChecked();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('input[type="radio"][value="totes"]')).toBeChecked();
  await expect(page.locator('input[type="radio"][value="totes"]')).toBeFocused();
}

test('the privacy link under the data line is a 44px target and opens the privacy policy', async ({
  page,
}) => {
  await page.goto('/personaliza', { waitUntil: 'networkidle' });

  const link = page.locator('[aria-live="polite"] a[href="/politica-de-privacidad"]');
  await expect(link).toBeVisible();
  expect((await link.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);

  await link.click();
  await expect(page).toHaveURL(/\/politica-de-privacidad$/);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText(/privacy policy/i);
});

test('Tab to the button and Enter opens WhatsApp with the category and the description', async ({
  page,
  context,
}) => {
  const requested = await stubWhatsApp(page);
  await openCustomize(page);
  await startAtTheTop(page);

  await chooseTotesWithArrows(page);
  await page.keyboard.press('Tab');
  await expect(page.locator('#customize-description')).toBeFocused();
  await page.locator('#customize-description').fill(DESCRIPTION);

  await page.keyboard.press('Tab');
  await expect(page.locator('button[type="submit"]')).toBeFocused();

  const popupOpened = context.waitForEvent('page');
  await page.keyboard.press('Enter');
  const popup = await popupOpened;
  await popup.waitForURL(/^https:\/\/wa\.me\//);

  const url = new URL(popup.url());
  const text = url.searchParams.get('text') ?? '';
  expect(url.pathname, 'el numero no sale de la configuracion').toMatch(/^\/\d{9,15}$/);
  // La categoria sale como etiqueta traducida, no como clave.
  expect(text).toContain('Category: Tote bags');
  expect(text).not.toContain('totes');
  // El `&`, la `#`, el acento y el salto de linea sobreviven al viaje por la URL.
  expect(text).toContain(DESCRIPTION);
  expect(requested, 'la ventana abierta no pidio la URL de WhatsApp').toHaveLength(1);
  // No se vacia el formulario y aparece el enlace de reserva.
  await expect(page.locator('#customize-description')).toHaveValue(DESCRIPTION);
  await expect(page.locator('[aria-live="polite"] a[href^="https://wa.me"]')).toHaveAttribute(
    'href',
    popup.url(),
  );
});

test('an empty description opens nothing and leaves the focus on the description', async ({
  page,
  context,
}) => {
  const requested = await stubWhatsApp(page);
  await openCustomize(page);
  await startAtTheTop(page);

  await chooseTotesWithArrows(page);
  await page.keyboard.press('Tab'); // descripcion, vacia
  await page.keyboard.press('Tab'); // boton
  await expect(page.locator('button[type="submit"]')).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.locator('#customize-description')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#customize-description')).toBeFocused();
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

  await page.locator('#customize-description').click();
  await page.keyboard.type('primera');
  await page.keyboard.press('Enter');
  await page.keyboard.type('segunda');

  await expect(page.locator('#customize-description')).toHaveValue('primera\nsegunda');
  await page.waitForTimeout(500);
  expect(context.pages(), 'Intro en el area de texto abrio una ventana').toHaveLength(1);
  expect(requested).toHaveLength(0);
  await expect(page.locator('[aria-live="polite"] a[href^="https://wa.me"]')).toHaveCount(0);
});

test('on a phone the panel scrolls into view after sending and the focus stays on the button', async ({
  page,
}) => {
  await stubWhatsApp(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await openCustomize(page);

  await page.locator('#customize-description').fill(DESCRIPTION);
  await page.locator('button[type="submit"]').focus();
  // El boton queda pegado al borde inferior: lo que se inserte debajo nace fuera de pantalla.
  await page.locator('button[type="submit"]').evaluate((b) => b.scrollIntoView({ block: 'end' }));
  await page.keyboard.press('Enter');

  const panel = page.locator('#customize-sent');
  await expect(panel).toBeVisible();
  await expect(panel).toBeInViewport();
  await expect(page.locator('button[type="submit"]')).toBeFocused();
});
