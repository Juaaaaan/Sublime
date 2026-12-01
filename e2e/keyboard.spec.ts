import { expect, test, type Page } from '@playwright/test';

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

  expect(
    order.some((e) => e.startsWith('button')),
    'ningun boton alcanzable',
  ).toBe(true);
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
 * Tareas 4.1 y 7.1 del change `home-redesign`: recorrido con Tab de **la portada entera**.
 *
 * Las tarjetas del mosaico de «The Botanical Elements» eran `<div [routerLink] tabindex="0">`:
 * enfocables, sin rol de enlace y **sin activarse con Intro** (WCAG 2.1.1). Este es el unico
 * sitio donde esa pulsacion se puede comprobar de verdad: Playwright manda un evento **de
 * confianza**, que dispara la accion por defecto del ancla. Un `KeyboardEvent` sintetico de
 * Karma no lo hace, asi que alli el caso pasaria igual sobre el `<div>` roto.
 *
 * Se afirma por **destino** y no por texto (el sitio se sirve en ingles con el
 * `Accept-Language` de Playwright), y lo que **no** debe ser enfocable se afirma igual de
 * explicito que lo que si: una tarjeta que parece pulsable y no lo es era el defecto original.
 */

type Stop = {
  tag: string;
  href: string | null;
  text: string;
  top: number;
  left: number;
  inHome: boolean;
  outlineStyle: string;
  outlineWidth: number;
};

/** Pulsa Tab hasta que el foco sale de la portada o la pagina se acaba, y devuelve cada parada. */
async function tabThroughHome(page: Page): Promise<Stop[]> {
  const stops: Stop[] = [];
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate((): Stop | null => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return {
        tag: el.tagName,
        href: el.getAttribute('href'),
        text: (el.getAttribute('aria-label') ?? el.textContent ?? '')
          .trim()
          .replace(/\s+/g, ' ')
          .slice(0, 40),
        top: Math.round(rect.top + window.scrollY),
        left: Math.round(rect.left),
        inHome: !!el.closest('#rc-home'),
        outlineStyle: style.outlineStyle,
        outlineWidth: parseFloat(style.outlineWidth),
      };
    });
    if (!stop) break;
    stops.push(stop);
  }
  return stops;
}

test.describe('home keyboard tour', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
  });

  test('every actionable element of the home is reached in visual order, and nothing else is', async ({
    page,
  }) => {
    const stops = await tabThroughHome(page);
    const home = stops.filter((s) => s.inHome);

    console.log(
      'Foco en la portada, en orden:\n  ' +
        home
          .map((s, n) => `${n + 1}. ${s.tag} ${s.href ?? ''} «${s.text}» (y=${s.top}, x=${s.left})`)
          .join('\n  '),
    );

    // Solo anclas: ni un `<div>` ni un `<span>` enfocable en toda la portada.
    expect(
      home.filter((s) => s.tag !== 'A').map((s) => `${s.tag} «${s.text}»`),
      'hay algo enfocable en la portada que no es un enlace',
    ).toEqual([]);

    // Los destinos, en el orden en que aparecen en pantalla: hero (2 CTA), mosaico (la
    // tarjeta con pagina), «ver todas», los dos CTA del taller y el enlace de «El oficio».
    // Las piezas de «Latest Release» no son enlaces: no hay ficha de producto todavia.
    expect(home.map((s) => s.href)).toEqual([
      '/colecciones',
      '/contacto',
      '/stock',
      '/stock',
      '/contacto',
      '/stock',
      '/colecciones',
    ]);

    // El orden del foco es el visual: arriba abajo y, en la misma fila, izquierda a derecha.
    // La tolerancia de 4px absorbe el desplazamiento del subrayado entre anclas de una fila.
    for (let i = 1; i < home.length; i++) {
      const [a, b] = [home[i - 1], home[i]];
      const sameRow = Math.abs(a.top - b.top) <= 4;
      expect(
        sameRow ? b.left > a.left : b.top > a.top,
        `«${b.text}» se enfoca despues de «${a.text}» pero esta antes en pantalla`,
      ).toBe(true);
    }

    // Foco visible en cada parada, con un contorno que cambia la forma y no solo el color.
    for (const s of home) {
      expect(s.outlineStyle, `«${s.text}» no dibuja contorno al enfocarse`).not.toBe('none');
      expect(s.outlineWidth, `«${s.text}» tiene un contorno de ancho 0`).toBeGreaterThan(0);
    }
  });

  test('the static pieces of the home offer nothing to focus', async ({ page }) => {
    // Las cinco pildoras de «The Botanical Elements» son estaticas a proposito: `/stock` no
    // lee ningun parametro de categoria y una pildora accionable prometeria un filtro que
    // no existe. La tarjeta de tote bags no tiene pagina (change 13), y los marcos de
    // «En el taller» son marcadores `aria-hidden` sin foto.
    const chips = page.locator('app-category-tabs ul li');
    await expect(chips).toHaveCount(5);

    const mosaic = page.locator('app-category-tabs section > div > *');
    await expect(mosaic).toHaveCount(2);

    const frames = page.locator('[data-testid="workshop-gallery"] > *');
    await expect(frames).toHaveCount(4);

    const focusable =
      'a, button, input, select, textarea, [tabindex], [contenteditable], [role="button"], [role="link"]';
    for (const [name, scope] of [
      ['pildoras', chips],
      ['tarjeta de tote bags', mosaic.nth(1)],
      ['marcos del taller', frames],
    ] as const) {
      const inside = await scope.evaluateAll(
        (nodes, selector) =>
          nodes.map((n) => n.matches(selector) || n.querySelector(selector) !== null),
        focusable,
      );
      expect(inside.some(Boolean), `${name}: hay algo enfocable`).toBe(false);
    }

    // La precondicion de la tarjeta con pagina: un ancla con `href`, no un `<div [routerLink]>`.
    const kinds = await mosaic.evaluateAll((nodes) =>
      nodes.map((node) => ({ tag: node.tagName, href: node.getAttribute('href') })),
    );
    expect(kinds).toEqual([
      { tag: 'A', href: '/stock' },
      { tag: 'DIV', href: null },
    ]);
  });

  test('Enter on each link of the home navigates to its destination', async ({ page }) => {
    const hrefs = await page
      .locator('#rc-home a[href]')
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')));
    // Siete anclas: si hay menos, alguna tarjeta ha dejado de serlo.
    expect(hrefs).toHaveLength(7);

    for (let index = 0; index < hrefs.length; index++) {
      await page.goto('/', { waitUntil: 'networkidle' });
      // `Tab` real hasta llegar a ese ancla: no se llama a `focus()`, que se saltaria justo
      // la comprobacion de que el orden de tabulacion lo alcanza.
      const target = page.locator('#rc-home a[href]').nth(index);
      for (let i = 0; i < 80; i++) {
        await page.keyboard.press('Tab');
        const reached = await target.evaluate((el) => el === document.activeElement);
        if (reached) break;
      }
      await expect(target, `Tab no llego al enlace ${index + 1}`).toBeFocused();

      await page.keyboard.press('Enter');
      await page.waitForURL((url) => url.pathname === hrefs[index], { timeout: 5000 });
      expect(new URL(page.url()).pathname, `Intro no navego a ${hrefs[index]}`).toBe(hrefs[index]);
    }
  });
});
