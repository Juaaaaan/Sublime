import { expect, Page, test } from '@playwright/test';

/**
 * Pruebas de navegador de `/contacto`: lo que Karma no puede ver. La principal es el envio
 * con la tecla Intro: un `KeyboardEvent` sintetico no es de confianza y el navegador no
 * dispara con el el envio implicito del formulario, asi que solo una pulsacion real prueba
 * que Intro en un campo de una sola linea llega a abrir WhatsApp.
 *
 * Playwright navega con `Accept-Language: en-US`, asi que la pagina sale en ingles: por eso
 * se localiza por `id` y no por el rotulo.
 */

const VALID = {
  name: 'Ana Pérez',
  email: 'ana@example.com',
  phone: '+34 612 345 678',
  message: 'Quiero un colgante & dos pendientes #1\nGracias, ¿cuánto tarda?',
};

/** Rellena el formulario con datos validos, sin enviar. */
async function fillValid(page: Page): Promise<string> {
  await page.locator('#contact-name').fill(VALID.name);
  await page.locator('#contact-email').fill(VALID.email);
  await page.locator('#contact-phone').fill(VALID.phone);
  await page.locator('#contact-subject').selectOption('custom');
  await page.locator('#contact-message').fill(VALID.message);
  return (await page.locator('#contact-subject option:checked').textContent())!.trim();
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

async function openContact(page: Page): Promise<void> {
  await page.goto('/contacto', { waitUntil: 'networkidle' });
}

test('Enter in a single-line field opens WhatsApp with the five data', async ({
  page,
  context,
}) => {
  const requested = await stubWhatsApp(page);
  await openContact(page);
  const subjectLabel = await fillValid(page);

  const popupOpened = context.waitForEvent('page');
  await page.locator('#contact-phone').press('Enter');
  const popup = await popupOpened;
  await popup.waitForURL(/^https:\/\/wa\.me\//);

  const url = new URL(popup.url());
  const text = url.searchParams.get('text') ?? '';
  expect(url.pathname, 'el numero no sale de la configuracion').toMatch(/^\/\d{9,15}$/);
  expect(text).toContain(VALID.name);
  expect(text).toContain(VALID.email);
  expect(text).toContain(VALID.phone);
  expect(text).toContain(subjectLabel);
  // El `&`, la `#`, el acento y el salto de linea sobreviven al viaje por la URL.
  expect(text).toContain(VALID.message);
  expect(requested, 'la ventana abierta no pidio la URL de WhatsApp').toHaveLength(1);
  // No se vacia el formulario y aparece el enlace de reserva.
  await expect(page.locator('#contact-name')).toHaveValue(VALID.name);
  await expect(page.locator('[aria-live="polite"] a')).toHaveAttribute('href', popup.url());
});

test('Enter with the phone empty opens nothing and leaves the focus on the phone', async ({
  page,
  context,
}) => {
  const requested = await stubWhatsApp(page);
  await openContact(page);
  await fillValid(page);
  await page.locator('#contact-phone').fill('');

  await page.locator('#contact-name').press('Enter');

  await expect(page.locator('#contact-phone')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#contact-phone')).toBeFocused();
  // Se deja pasar un margen para que una ventana, si se fuera a abrir, llegara a abrirse.
  await page.waitForTimeout(500);
  expect(context.pages(), 'se abrio una ventana con el formulario invalido').toHaveLength(1);
  expect(requested).toHaveLength(0);
});
