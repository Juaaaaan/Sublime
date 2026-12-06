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

// Por debajo de `xl` la barra no existe: las paginas se alcanzan abriendo el menu.
test('below the desktop width the pages are reached with Tab through the menu', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  const control = page.locator('app-navbar button[aria-expanded]');

  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('Tab');
    if (await control.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(control).toBeFocused();
  await page.keyboard.press('Space');
  // Sin esperar al panel, el Tab siguiente saldria de la cabecera antes de que exista.
  await expect(page.locator('#navbar-mobile-menu')).toBeVisible();

  for (const route of ['/', '/colecciones', '/cuidados', '/stock', '/personaliza', '/tote-bags']) {
    await page.keyboard.press('Tab');
    await expect(page.locator(`#navbar-mobile-menu a[href="${route}"]`)).toBeFocused();
  }
  for (const route of ['/joyeria', '/talleres', '/contacto']) {
    await page.keyboard.press('Tab');
    await expect(page.locator(`#navbar-mobile-menu a[href="${route}"]`)).toBeFocused();
  }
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

    // Los destinos, en el orden en que aparecen en pantalla: hero (2 CTA), mosaico (las dos
    // tarjetas con pagina: pendientes y tote bags), «ver todas», los dos CTA del taller y el
    // enlace de «El oficio».
    // Las piezas de «Latest Release» no son enlaces: no hay ficha de producto todavia.
    expect(home.map((s) => s.href)).toEqual([
      '/colecciones',
      '/contacto',
      '/joyeria',
      '/tote-bags',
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
    // no existe, y los marcos de «En el taller» son marcadores `aria-hidden` sin foto. La
    // tarjeta de tote bags **ya tiene pagina** (change `tote-bags-page`) y es un enlace: se
    // afirma mas abajo y en el recorrido de `/tote-bags`.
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
      { tag: 'A', href: '/joyeria' },
      { tag: 'A', href: '/tote-bags' },
    ]);
  });

  test('Enter on each link of the home navigates to its destination', async ({ page }) => {
    const hrefs = await page
      .locator('#rc-home a[href]')
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')));
    // Ocho anclas: si hay menos, alguna tarjeta ha dejado de serlo.
    expect(hrefs).toHaveLength(8);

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

/**
 * Tarea 4.3 del change `tote-bags-page`: teclado en `/tote-bags` y en los dos puntos de entrada.
 *
 * Las tarjetas de tote bags son **contenido estatico** (design D-5): pulsarlas no hace nada, asi
 * que no pueden recibir el foco ni parecer enlaces. Se afirma de las dos maneras que importan:
 * con Tab real (ninguna parada cae dentro de una tarjeta) y por estructura (ninguna tarjeta
 * contiene nada enfocable). Lo contrario era el defecto de la portada original.
 */
test.describe('/tote-bags keyboard tour', () => {
  test('Tab never lands on a card, and the page offers only the site chrome to focus', async ({
    page,
  }) => {
    await page.goto('/tote-bags', { waitUntil: 'networkidle' });
    await expect(page.locator('app-tote-bag-card')).toHaveCount(11);

    const stops: { tag: string; inCard: boolean; inPage: boolean; text: string }[] = [];
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press('Tab');
      const stop = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        return {
          tag: el.tagName,
          inCard: !!el.closest('app-tote-bag-card'),
          inPage: !!el.closest('app-tote-bags'),
          text: (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30),
        };
      });
      if (!stop) break;
      stops.push(stop);
    }
    console.log('Foco en /tote-bags:\n  ' + stops.map((s) => `${s.tag} «${s.text}»`).join('\n  '));

    // Un recorrido sin paradas no probaria nada: la navegacion y el pie si son enfocables.
    expect(stops.length, 'el recorrido con Tab no avanza').toBeGreaterThan(5);
    expect(
      stops.filter((s) => s.inCard).map((s) => `${s.tag} «${s.text}»`),
      'una tarjeta recibio el foco',
    ).toEqual([]);
    expect(
      stops.filter((s) => s.inPage).map((s) => `${s.tag} «${s.text}»`),
      'la pagina de tote bags no ofrece nada enfocable propio',
    ).toEqual([]);
  });

  test('no card contains anything focusable or announces itself as a control', async ({ page }) => {
    await page.goto('/tote-bags', { waitUntil: 'networkidle' });
    const cards = page.locator('app-tote-bag-card');
    await expect(cards).toHaveCount(11);

    const focusable =
      'a, button, input, select, textarea, [tabindex], [contenteditable], [role="button"], [role="link"]';
    const offenders = await cards.evaluateAll(
      (nodes, selector) =>
        nodes.flatMap((n, i) =>
          n.matches(selector) || n.querySelector(selector) ? [`tarjeta ${i + 1}`] : [],
        ),
      focusable,
    );
    expect(offenders, 'tarjetas con algo enfocable').toEqual([]);

    const cursors = await cards.evaluateAll((nodes) =>
      nodes.map((n) => getComputedStyle(n.querySelector('article')!).cursor),
    );
    expect(new Set(cursors), 'una tarjeta con cursor de enlace promete una accion').toEqual(
      new Set(['auto']),
    );
  });

  test('the Tote bags link of the navigation is reached with Tab and opens the page with Enter', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const link = page.locator('nav').first().locator('a[href="/tote-bags"]').first();

    // `Tab` real hasta llegar: no se llama a `focus()`, que se saltaria justo la comprobacion.
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab');
      if (await link.evaluate((el) => el === document.activeElement)) break;
    }
    await expect(link, 'Tab no llego al enlace de la navegacion').toBeFocused();

    const outline = await link.evaluate((el) => {
      const s = getComputedStyle(el);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    expect(outline.style, 'el enlace enfocado no dibuja contorno').not.toBe('none');
    expect(outline.width).toBeGreaterThan(0);

    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.pathname === '/tote-bags', { timeout: 5000 });
    await expect(page.locator('app-tote-bags h1')).toBeVisible();
    await expect(
      page.locator('nav').first().locator('a[href="/tote-bags"]').first(),
      'el enlace no queda marcado como pagina actual',
    ).toHaveAttribute('aria-current', 'page');
  });

  test('the navigation keeps its order with Tote bags between Customise and Contact', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const hrefs = await page
      .locator('nav')
      .first()
      .locator('a')
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')));
    const order = [
      '/colecciones',
      '/cuidados',
      '/stock',
      '/personaliza',
      '/tote-bags',
      '/contacto',
    ];
    expect(hrefs.filter((h) => order.includes(h ?? ''))).toEqual(order);
  });

  test('the tote bags card of the home is a link: visible focus, ring readable, Enter navigates', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const card = page.locator('app-category-tabs a[href="/tote-bags"]');
    await expect(card).toHaveCount(1);

    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      if (await card.evaluate((el) => el === document.activeElement)) break;
    }
    await expect(card, 'Tab no llego a la tarjeta de tote bags').toBeFocused();

    // El anillo (outline-2, offset-2) se dibuja **fuera** de la tarjeta, sobre el lienzo blanco,
    // y no sobre su fondo Deep Moss: se mide contra el lienzo (SC 1.4.11, 3:1).
    const ring = await card.evaluate((el) => {
      const s = getComputedStyle(el);
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
      ctx.fillStyle = s.outlineColor;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      const lin = (c: number): number => {
        const v = c / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      };
      const l = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      return {
        style: s.outlineStyle,
        width: parseFloat(s.outlineWidth),
        offset: parseFloat(s.outlineOffset),
        ratioOnWhite: 1.05 / (l + 0.05),
        canvas: getComputedStyle(document.body).backgroundColor,
      };
    });
    console.log(`Anillo de foco de la tarjeta de tote bags: ${JSON.stringify(ring)}`);
    expect(ring.style).not.toBe('none');
    expect(ring.width).toBeGreaterThanOrEqual(2);
    expect(ring.offset, 'con offset 0 el anillo caeria sobre el fondo oscuro').toBeGreaterThan(0);
    expect(ring.canvas, 'el lienzo bajo el anillo debe ser blanco').toBe('rgb(255, 255, 255)');
    expect(ring.ratioOnWhite, 'contraste del anillo sobre el lienzo').toBeGreaterThanOrEqual(3);

    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.pathname === '/tote-bags', { timeout: 5000 });
    await expect(page.locator('app-tote-bags h1')).toBeVisible();
  });
});
