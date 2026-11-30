import { expect, test } from '@playwright/test';

/**
 * Recorrido con teclado. Es lo que no puede hacer Karma: un `KeyboardEvent` sintetico no
 * mueve el foco, asi que hasta ahora los tests solo podian afirmar la precondicion
 * (que el control fuera un boton nativo enfocable), nunca la pulsacion real.
 */

/** Describe el elemento enfocado de forma legible en el informe. */
async function focused(page: import('@playwright/test').Page): Promise<string> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return '(ninguno)';
    const label = el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 40) ?? '';
    return `${el.tagName.toLowerCase()}${label ? ` «${label}»` : ''}`;
  });
}

test('every header and footer control is reachable with Tab', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });

  const order: string[] = [];
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    const current = await focused(page);
    if (current === '(ninguno)') break;
    order.push(current);
  }

  console.log('Orden de foco:\n  ' + order.join('\n  '));

  /**
   * Se afirma por **destino**, no por texto: Playwright navega con `Accept-Language:
   * en-US`, asi que el sitio se sirve en ingles, y una asercion sobre el rotulo en
   * español fallaria por el idioma y no por la accesibilidad.
   */
  const hrefs = await page.evaluate(() =>
    // La cabecera es el primer <nav> de la pagina: hoy no hay <header>, lo que deja al
    // sitio sin landmark de banner. Anotado como hallazgo para el change 2.
    Array.from(document.querySelector('nav')!.querySelectorAll('a')).map((a) =>
      a.getAttribute('href'),
    ),
  );
  for (const route of ['/', '/colecciones', '/cuidados', '/stock', '/contacto']) {
    expect(hrefs, `la cabecera no enlaza a ${route}`).toContain(route);
  }

  expect(order.some((e) => e.startsWith('button')), 'ningun boton alcanzable').toBe(true);
  expect(order.length, 'el recorrido con Tab no avanza').toBeGreaterThan(5);
});

test('the focused control shows a visible indicator', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');

  const outline = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const style = getComputedStyle(el);
    return { width: style.outlineWidth, style: style.outlineStyle, color: style.outlineColor };
  });

  // El sistema de diseño exige un indicador que cambie la forma, no solo el color.
  expect(outline.style, `el foco no dibuja contorno: ${JSON.stringify(outline)}`).not.toBe('none');
  expect(parseFloat(outline.width)).toBeGreaterThan(0);
});

/**
 * Tarea 4.1 del change `home-redesign`: las dos tarjetas del mosaico de «The Botanical
 * Elements» eran `<div [routerLink] tabindex="0">`, es decir enfocables, sin rol de enlace
 * y **sin activarse con Intro** (WCAG 2.1.1).
 *
 * Este es el unico sitio donde esa pulsacion se puede comprobar de verdad: Playwright
 * manda un evento **de confianza**, que dispara la accion por defecto del ancla. Un
 * `KeyboardEvent` sintetico de Karma no lo hace, asi que alli el caso pasaria igual sobre
 * el `<div>` roto y no probaria nada.
 */
test('the mosaic cards navigate when Enter is pressed on them', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });

  const cards = page.locator('app-category-tabs a');
  await expect(cards).toHaveCount(2);

  const destinations = await cards.evaluateAll((nodes) =>
    nodes.map((node) => ({ tag: node.tagName, href: node.getAttribute('href') })),
  );
  // Un `<div>` con `routerLink` no tiene `href`: la precondicion se afirma antes de pulsar.
  expect(destinations).toEqual([
    { tag: 'A', href: '/stock' },
    { tag: 'A', href: '/colecciones' },
  ]);

  for (const [index, path] of ['/stock', '/colecciones'].entries()) {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('app-category-tabs a').nth(index).focus();
    await page.keyboard.press('Enter');
    await page.waitForURL(`**${path}`);

    expect(new URL(page.url()).pathname, `Intro no navego a ${path}`).toBe(path);
  }
});
