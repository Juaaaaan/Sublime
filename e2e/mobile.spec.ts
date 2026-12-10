import { expect, test, type Locator, type Page } from '@playwright/test';
import { ROUTES } from './routes';
import { stubVercelInsights } from './vercel';

/**
 * Margenes y zonas pulsables en pantallas estrechas (change `mobile-responsive-pass`,
 * seccion 2). Se miden cajas y se pregunta al navegador que hay bajo un punto: una clase
 * puede estar puesta y la zona seguir tapada por un vecino.
 *
 * `rest/v1` se intercepta (guardian de `catalog-data-model`): ni los filtros ni las tarjetas
 * dependen del contenido de la base real.
 */

test.use({ locale: 'es-ES' });

const CATEGORIES = ['pendientes', 'colgantes', 'pulseras', 'earcuff', 'chokers'].map((slug, i) => ({
  name: slug,
  slug,
  sort_order: i + 1,
}));

const PRODUCTS = CATEGORIES.map((category, i) => ({
  id: `test-${i}`,
  name: `Pieza de prueba ${i}`,
  slug: `pieza-prueba-${i}`,
  description: 'Descripcion de prueba',
  price: 10 + i,
  is_customizable: false,
  badge: null,
  category: { name: category.name, slug: category.slug },
  collection: null,
  images: [],
}));

const COLLECTIONS = [
  {
    id: 'col-1',
    name: 'Serie de prueba',
    slug: 'serie-prueba',
    description: '',
    products: PRODUCTS,
  },
];

async function serve(page: Page): Promise<void> {
  await stubVercelInsights(page);
  await page.route('**/rest/v1/**', (route) => {
    const url = route.request().url();
    if (route.request().method() !== 'GET') return route.abort();
    const body = url.includes('/collections')
      ? COLLECTIONS
      : url.includes('/categories')
        ? CATEGORIES
        : url.includes('/products')
          ? PRODUCTS
          : [];
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  });
}

async function open(page: Page, width: number, path = '/'): Promise<void> {
  await serve(page);
  await page.setViewportSize({ width, height: 844 });
  await page.goto(path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

/**
 * Distancia minima a cada borde de la ventana de lo que se ve dentro de cada region: textos,
 * imagenes, controles y cajas con fondo o borde. Las bandas a sangre (de borde a borde) no
 * cuentan como contenido; lo que llevan dentro, si.
 */
function measureOffsets(page: Page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const regions = { header: 'app-navbar header > div', main: 'main', footer: 'app-footer' };

    const isHidden = (el: Element) => {
      for (let node: Element | null = el; node; node = node.parentElement) {
        const s = getComputedStyle(node);
        if (s.display === 'none' || s.visibility === 'hidden' || node.matches('.sr-only')) {
          return true;
        }
      }
      return false;
    };
    const isPainted = (el: Element) => {
      if (el.matches('img, input, select, textarea, button')) return true;
      const s = getComputedStyle(el);
      return s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderLeftWidth) > 0;
    };
    /** Lo que un antecesor recorta no se ve: la caja se limita a la suya. */
    const clip = (el: Element, r: DOMRect) => {
      let { left, right } = r;
      for (let node = el.parentElement; node; node = node.parentElement) {
        if (getComputedStyle(node).overflowX !== 'visible') {
          const box = node.getBoundingClientRect();
          left = Math.max(left, box.left);
          right = Math.min(right, box.right);
        }
      }
      return { left, right, width: r.width, height: r.height };
    };

    return Object.fromEntries(
      Object.entries(regions).map(([name, selector]) => {
        const root = document.querySelector(selector)!;
        const boxes: { left: number; right: number; what: string }[] = [];
        const add = (el: Element, r: DOMRect) => {
          const c = clip(el, r);
          const bleeds = c.left <= 0.5 && c.right >= width - 0.5;
          if (c.width <= 1 || c.height <= 1 || c.right <= c.left || bleeds) return;
          const what = `${el.tagName.toLowerCase()} ${el.textContent!.trim().slice(0, 30)}`;
          boxes.push({ left: c.left, right: width - c.right, what });
        };

        for (const el of Array.from(root.querySelectorAll('*'))) {
          if (isHidden(el)) continue;
          if (isPainted(el)) add(el, el.getBoundingClientRect());
          for (const node of Array.from(el.childNodes)) {
            if (node.nodeType !== Node.TEXT_NODE || !node.textContent!.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            for (const r of Array.from(range.getClientRects())) add(el, r);
          }
        }

        const nearest = (side: 'left' | 'right') =>
          boxes.reduce((a, b) => (b[side] < a[side] ? b : a));
        const left = nearest('left');
        const right = nearest('right');
        return [
          name,
          {
            left: Math.round(left.left),
            leftBy: left.what,
            right: Math.round(right.right),
            rightBy: right.what,
          },
        ];
      }),
    );
  });
}

for (const width of [320, 390]) {
  for (const route of ROUTES) {
    test(`${route.path} at ${width}px starts 16px from the edge`, async ({ page }) => {
      await open(page, width, route.path);

      const offsets = await measureOffsets(page);

      for (const [region, m] of Object.entries(offsets)) {
        expect(m.left, `${region}, izquierda: ${m.leftBy}`).toBe(16);
        expect(m.right, `${region}, derecha: ${m.rightBy}`).toBeGreaterThanOrEqual(16);
      }
      expect(offsets['header'].right, offsets['header'].rightBy).toBe(16);
    });
  }
}

/** Alto de cada enlace visible, con su texto para que el fallo diga cual es. */
function heights(links: Locator) {
  return links.evaluateAll((all) =>
    all
      .map((a) => ({
        name: a.textContent!.trim().slice(0, 40),
        ...a.getBoundingClientRect().toJSON(),
      }))
      .filter((a) => a.width > 0),
  );
}

/** Ninguna pareja de cajas se pisa (con medio pixel de holgura por redondeo). */
function expectNoOverlap(
  boxes: { name: string; left: number; right: number; top: number; bottom: number }[],
): void {
  boxes.forEach((a, i) => {
    for (const b of boxes.slice(i + 1)) {
      const overlap =
        Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 &&
        Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
      expect(overlap, `${a.name} pisa a ${b.name}`).toBe(false);
    }
  });
}

for (const width of [320, 390, 768, 1024, 1279]) {
  test(`footer links are 44px targets at ${width}px`, async ({ page }) => {
    await open(page, width, '/contacto');

    const links = await heights(page.locator('app-footer a'));

    expect(links.length).toBeGreaterThanOrEqual(6);
    for (const link of links) expect(link.height, link.name).toBeGreaterThanOrEqual(44);
    expectNoOverlap(links);
  });

  test(`the legal row of the footer stays on screen at ${width}px`, async ({ page }) => {
    await open(page, width, '/contacto');

    const legal = page.locator('app-footer nav[aria-label] a');
    await expect(legal).toHaveCount(3);
    const boxes = await legal.evaluateAll((all) =>
      all.map((a) => {
        const box = a.getBoundingClientRect();
        return { left: box.left, right: box.right, height: box.height };
      }),
    );
    for (const box of boxes) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });

  test(`menu links are 44px targets at ${width}px`, async ({ page }) => {
    await open(page, width);
    await page.locator('app-navbar button[aria-expanded]').click();
    const anchors = page.locator('#navbar-mobile-menu nav a');
    // El menu se pinta despues del clic: `evaluateAll` no espera y podia medir cero enlaces.
    await expect(anchors).toHaveCount(9);

    const links = await heights(anchors);

    expect(links.length).toBe(9);
    for (const link of links) expect(link.height, link.name).toBeGreaterThanOrEqual(44);
    expectNoOverlap(links);
  });

  test(`every link of the home page is a 44px target at ${width}px`, async ({ page }) => {
    await open(page, width);

    const links = await heights(page.locator('main a, main button'));

    expect(links.map((l) => l.name)).toEqual(
      expect.arrayContaining(['Ver todas las piezas', 'Ver las piezas']),
    );
    for (const link of links) expect(link.height, link.name).toBeGreaterThanOrEqual(44);
  });
}

test('the footer keeps its compact links at 1280px', async ({ page }) => {
  await open(page, 1280, '/contacto');

  const links = await heights(page.locator('app-footer a'));

  for (const link of links) expect(link.height, link.name).toBeLessThan(30);
});

/** Que control hay 8px por encima y por debajo del dibujo de cada chip. */
function probeChips(chips: Locator) {
  return chips.evaluateAll((all) =>
    all.map((chip) => {
      chip.scrollIntoView({ block: 'center' });
      const r = chip.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const hits = (y: number) => document.elementFromPoint(x, y)?.closest('button') === chip;
      const zone = getComputedStyle(chip, '::after');
      return {
        name: chip.textContent!.trim().slice(0, 20),
        width: r.width,
        height: r.height,
        above: hits(r.top - 8),
        below: hits(r.bottom + 8),
        zone: zone.display === 'none' ? 0 : parseFloat(zone.height) || 0,
        left: r.left,
        right: r.right,
        // Posicion en el documento: la zona sobresale 10px por arriba y por abajo.
        top: r.top + window.scrollY - 10,
        bottom: r.bottom + window.scrollY + 10,
      };
    }),
  );
}

function expectTargets(chips: Awaited<ReturnType<typeof probeChips>>): void {
  for (const chip of chips) {
    expect(chip.height, `${chip.name}: dibujo`).toBe(24);
    expect(chip.zone, `${chip.name}: zona`).toBe(44);
    expect(chip.width, `${chip.name}: ancho`).toBeGreaterThanOrEqual(44);
    expect(chip.above, `${chip.name}: 8px por encima`).toBe(true);
    expect(chip.below, `${chip.name}: 8px por debajo`).toBe(true);
  }
  expectNoOverlap(chips);
}

for (const width of [320, 390, 768, 1024]) {
  test(`the jewellery filters keep their look and give 44px at ${width}px`, async ({ page }) => {
    await open(page, width, '/joyeria');
    const chips = page.locator('app-jewelry [role="group"] button');
    await expect(chips).toHaveCount(6);

    const measured = await probeChips(chips);

    expectTargets(measured);
    if (width === 320) {
      expect(new Set(measured.map((c) => c.top)).size, 'filas de filtros').toBeGreaterThan(1);
    }

    // Pulsar fuera del dibujo, dentro de la zona, filtra.
    await chips.nth(1).scrollIntoViewIfNeeded();
    const box = (await chips.nth(1).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height + 8);
    await expect(chips.nth(1)).toHaveAttribute('aria-pressed', 'true');
  });
}

for (const width of [320, 390, 768, 1024]) {
  test(`the language chips give 44px at ${width}px`, async ({ page }) => {
    await open(page, width);
    if (width < 640) await page.locator('app-navbar button[aria-expanded]').click();
    const chips = page.locator('app-navbar app-language-switcher:visible button');
    await expect(chips).toHaveCount(2);

    expectTargets(await probeChips(chips));

    const box = (await chips.nth(1).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y - 8);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
}

test('at 1280px the chips have no extra target area', async ({ page }) => {
  await open(page, 1280, '/joyeria');
  const chips = page.locator('app-jewelry [role="group"] button');
  await expect(chips).toHaveCount(6);

  for (const chip of await probeChips(chips)) {
    expect(chip.height).toBe(24);
    expect(chip.zone).toBe(0);
    expect(chip.above).toBe(false);
  }
});

for (const width of [320, 390, 1024]) {
  test(`the controls of the cart panel are 44px targets at ${width}px`, async ({ page }) => {
    await page.addInitScript(
      (data) => localStorage.setItem('sublime.cart.v1', data),
      JSON.stringify({
        lines: [{ product: PRODUCTS[0], quantity: 1, max: 10, source: 'catalogue' }],
        shipping: 'mainland',
      }),
    );
    await open(page, width, '/contacto');
    await page.locator('app-navbar button[aria-label^="Cesta"]').click();
    const drawer = page.locator('app-cart-drawer dialog');
    await expect(drawer.getByTestId('remove')).toBeVisible();
    // La entrada desliza el panel: se mide cuando ya no se mueve.
    await page.waitForTimeout(500);

    const controls = await heights(drawer.locator('a, button'));

    expect(controls.length).toBeGreaterThanOrEqual(5);
    for (const control of controls) {
      expect(control.height, control.name).toBeGreaterThanOrEqual(44);
      expect(control.width, control.name).toBeGreaterThanOrEqual(44);
    }
    expectNoOverlap(controls);
  });
}

// ───────────────────────────── Maquetas (seccion 3 del change) ─────────────────────────────

/** Cajas de los elementos que casan, redondeadas a decimas. */
function boxes(page: Page, selector: string) {
  return page
    .locator(selector)
    .evaluateAll((all) => all.map((e) => e.getBoundingClientRect().toJSON()));
}

for (const width of [320, 390, 768]) {
  test(`no text of the home mosaic is cut at ${width}px`, async ({ page }) => {
    await open(page, width);

    const cards = await page.locator('app-category-tabs section > div > *').evaluateAll((all) =>
      all.map((card) => {
        const box = card.getBoundingClientRect();
        const texts = Array.from(card.querySelectorAll('h3, h3 ~ span, span:has(+ h3)'));
        return {
          texts: texts.map((t) => {
            const r = t.getBoundingClientRect();
            return {
              what: t.textContent!.trim().slice(0, 30),
              inside:
                r.top >= box.top - 0.5 &&
                r.bottom <= box.bottom + 0.5 &&
                r.left >= box.left - 0.5 &&
                r.right <= box.right + 0.5,
              cut: t.scrollWidth > (t as HTMLElement).offsetWidth + 1,
            };
          }),
        };
      }),
    );

    expect(cards.length).toBe(2);
    for (const card of cards) {
      // Antecabeza, titulo, descripcion y rotulo.
      expect(card.texts.length).toBe(4);
      for (const text of card.texts) {
        expect(text.inside, text.what).toBe(true);
        expect(text.cut, text.what).toBe(false);
      }
    }
  });
}

for (const width of [320, 390]) {
  test(`the workshop form fields are at least 220px wide at ${width}px`, async ({ page }) => {
    await open(page, width, '/talleres');

    const fields = await boxes(page, '#reserva form :is(input, select, textarea)');

    expect(fields.length).toBe(5);
    for (const field of fields) expect(field.width).toBeGreaterThanOrEqual(220);
    const [submit] = await boxes(page, '#reserva form button[type=submit]');
    expect(submit.height).toBeGreaterThanOrEqual(44);
    expect(submit.height, 'dos lineas como mucho').toBeLessThanOrEqual(60);
  });

  for (const route of ['/', '/tote-bags']) {
    test(`no headline of ${route} is over 32px at ${width}px`, async ({ page }) => {
      await open(page, width, route);

      const sizes = await page
        .locator('main :is(h1, h2):not(.sr-only)')
        .evaluateAll((all) => all.map((h) => parseFloat(getComputedStyle(h).fontSize)));

      expect(sizes.length).toBeGreaterThanOrEqual(2);
      for (const size of sizes) expect(size).toBeLessThanOrEqual(32);
    });
  }
}

test('the headlines keep 48px from 768px', async ({ page }) => {
  for (const route of ['/', '/tote-bags']) {
    await open(page, 768, route);
    await expect(page.locator('main h1')).toHaveCSS('font-size', '48px');
  }
});

for (const [locale, label] of [
  ['es-ES', 'Abrir WhatsApp con mi idea'],
  ['en-GB', 'Open WhatsApp with my idea'],
]) {
  test.describe(`customise call to action, ${locale}`, () => {
    test.use({ locale });

    for (const [width, height] of [
      [390, 44],
      // A 320 la etiqueta (unos 260px) no cabe en los 206 del boton: dos lineas.
      [320, 60],
    ]) {
      test(`takes ${height}px at ${width}px`, async ({ page }) => {
        await open(page, width, '/personaliza');
        const button = page.locator('main form button[type=submit]');
        await expect(button).toContainText(label);

        const box = (await button.boundingBox())!;

        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(Math.round(box.height)).toBe(height);
      });
    }
  });
}

for (const [route, list] of [
  ['/', 'app-guarantees-band li'],
  ['/cuidados', 'app-care-highlights li'],
]) {
  for (const width of [320, 768]) {
    test(`the value texts of ${route} have room at ${width}px`, async ({ page }) => {
      await open(page, width, route);

      // Hueco para el texto: el ancho de la fila menos la caja de icono (48) y el hueco (16).
      const rows = await boxes(page, list);

      expect(rows.length).toBe(3);
      expect(new Set(rows.map((r) => Math.round(r.left))).size, 'apilados').toBe(1);
      const widest = Math.max(...rows.map((r) => r.width));
      expect(widest - 64).toBeGreaterThanOrEqual(width === 320 ? 170 : 300);
    });
  }
}

for (const [route, photo] of [
  ['/', 'app-hero figure'],
  ['/personaliza', 'app-customize aside > div:first-child'],
]) {
  test(`the tall photo of ${route} fits a tablet screen`, async ({ page }) => {
    await open(page, 768, route);

    const [box] = await boxes(page, photo);

    expect(Math.round(box.width)).toBe(512);
    expect(Math.round(box.height)).toBe(640);
    expect(Math.round(box.left)).toBe(Math.round(768 - box.right));
  });
}

for (const [width, columns] of [
  [767, 1],
  [768, 2],
  [1023, 2],
  [1024, 3],
]) {
  test(`tote bags lays ${columns} columns at ${width}px`, async ({ page }) => {
    await open(page, width, '/tote-bags');

    const cards = await boxes(page, 'app-tote-bag-card');

    expect(new Set(cards.map((c) => Math.round(c.left))).size).toBe(columns);
  });
}

// ───────────────────────────── Verificacion de QA ─────────────────────────────

/**
 * Textos y controles que se salen de la ventana o que un antecesor con `overflow: hidden`
 * recorta. `measureOffsets` recorta las cajas antes de medirlas, asi que un texto cortado
 * le pasa desapercibido: aqui se compara la caja sin recortar.
 */
function findCut(page: Page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const hidden = (el: Element) => {
      for (let node: Element | null = el; node; node = node.parentElement) {
        const s = getComputedStyle(node);
        if (s.display === 'none' || s.visibility === 'hidden' || node.matches('.sr-only')) {
          return true;
        }
      }
      return false;
    };
    const cut = new Set<string>();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement!;
      const text = node.textContent!.trim();
      if (!text || el.closest('script, style, option') || hidden(el)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of Array.from(range.getClientRects())) {
        if (r.width <= 1) continue;
        if (r.left < -1 || r.right > width + 1) cut.add(`fuera: ${text.slice(0, 40)}`);
        for (let a: Element | null = el; a && a !== document.body; a = a.parentElement) {
          const s = getComputedStyle(a);
          const box = a.getBoundingClientRect();
          if (s.overflowX === 'hidden' && (r.left < box.left - 1 || r.right > box.right + 1)) {
            cut.add(`cortado a lo ancho: ${text.slice(0, 40)}`);
          }
          // 3px de holgura: la caja de una linea sobresale del interlineado apretado.
          if (s.overflowY === 'hidden' && (r.top < box.top - 3 || r.bottom > box.bottom + 3)) {
            cut.add(`cortado a lo alto: ${text.slice(0, 40)}`);
          }
        }
      }
    }
    for (const c of Array.from(document.querySelectorAll('a, button, input, select, textarea'))) {
      const r = c.getBoundingClientRect();
      if (hidden(c) || r.width <= 1) continue;
      if (r.left < -1 || r.right > width + 1) {
        cut.add(`control fuera: ${c.textContent!.trim().slice(0, 40) || c.tagName}`);
      }
    }
    return Array.from(cut);
  });
}

for (const locale of ['es-ES', 'en-GB']) {
  test.describe(`narrow screens, ${locale}`, () => {
    test.use({ locale });

    for (const width of [320, 390, 768]) {
      test(`no text nor control of any page is cut at ${width}px`, async ({ page }) => {
        const found: string[] = [];
        for (const route of ROUTES) {
          await open(page, width, route.path);
          found.push(...(await findCut(page)).map((what) => `${route.path} ${what}`));
        }

        expect(found).toEqual([]);
      });
    }

    // El mosaico pasa a dos columnas desde `md`: de 768 a 1023 son sus tarjetas mas estrechas.
    for (const width of [320, 390, 768, 900, 1023]) {
      test(`the home mosaic keeps its texts inside the cards at ${width}px`, async ({ page }) => {
        await open(page, width);

        const cards = await page.locator('app-category-tabs section > div > *').evaluateAll((all) =>
          all.map((card) => {
            const box = card.getBoundingClientRect();
            const texts = Array.from(card.querySelectorAll('h3, h3 ~ span, span:has(+ h3)'));
            return texts.map((t) => {
              const r = t.getBoundingClientRect();
              return {
                what: t.textContent!.trim().slice(0, 30),
                ok:
                  r.top >= box.top - 0.5 &&
                  r.bottom <= box.bottom + 0.5 &&
                  r.left >= box.left - 0.5 &&
                  r.right <= box.right + 0.5 &&
                  t.scrollWidth <= (t as HTMLElement).offsetWidth + 1,
              };
            });
          }),
        );

        expect(cards.map((texts) => texts.length)).toEqual([4, 4]);
        expect(cards.flat().filter((t) => !t.ok)).toEqual([]);
      });
    }
  });
}

// ─────────────── Mosaico por debajo de `lg`: foto limpia y texto fuera de ella ───────────────

for (const lang of ['es', 'en'] as const) {
  test.describe(`home mosaic below lg (${lang})`, () => {
    test.use({ locale: lang });

    for (const width of [320, 390, 768, 900, 1023]) {
      test(`the photo is clean above its text and no headline outranks the title at ${width}px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/', { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);

        const found = await page.locator('app-category-tabs section').evaluate((section) => {
          const rgb = (css: string): number[] => {
            const ctx = document
              .createElement('canvas')
              .getContext('2d', { willReadFrequently: true })!;
            ctx.fillStyle = css;
            ctx.fillRect(0, 0, 1, 1);
            return Array.from(ctx.getImageData(0, 0, 1, 1).data);
          };
          const lum = (c: number[]) => {
            const [r, g, b] = c.slice(0, 3).map((v) => {
              const s = v / 255;
              return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          const card = section.querySelector('a[href="/joyeria"]')!;
          const media = card.querySelector('img')!.parentElement!.getBoundingClientRect();
          const text = card.lastElementChild as HTMLElement;
          const bg = rgb(getComputedStyle(text).backgroundColor);
          const lines = Array.from(text.querySelectorAll<HTMLElement>('h3, span'));
          const plain = section.querySelector('a[href="/tote-bags"]')!;
          const plainBox = plain.getBoundingClientRect();
          const plainText = plain.lastElementChild!.getBoundingClientRect();
          const plainBg = rgb(getComputedStyle(plain).backgroundColor);
          return {
            plain: {
              top: plainBox.top - card.getBoundingClientRect().top,
              height: plainBox.height,
              shorter: card.getBoundingClientRect().height - plainBox.height,
              spare: plainBox.height - plainText.height,
              contrast: Math.min(
                ...Array.from(plain.lastElementChild!.querySelectorAll('h3, span'), (l) => {
                  const [hi, lo] = [lum(rgb(getComputedStyle(l).color)), lum(plainBg)].sort(
                    (a, b) => b - a,
                  );
                  return (hi + 0.05) / (lo + 0.05);
                }),
              ),
            },
            ratio: media.width / media.height,
            textBelow: text.getBoundingClientRect().top - media.bottom,
            overlays: Array.from(card.querySelectorAll('[aria-hidden="true"]')).filter(
              (o) => getComputedStyle(o).display !== 'none',
            ).length,
            alpha: bg[3],
            contrast: Math.min(
              ...lines.map((l) => {
                const [hi, lo] = [lum(rgb(getComputedStyle(l).color)), lum(bg)].sort(
                  (a, b) => b - a,
                );
                return (hi + 0.05) / (lo + 0.05);
              }),
            ),
            cut: Array.from(section.querySelectorAll<HTMLElement>('h3, h3 ~ span, span:has(+ h3)'))
              .filter((t) => {
                const r = t.getBoundingClientRect();
                const box = t.closest('section > div > *')!.getBoundingClientRect();
                return (
                  r.top < box.top - 0.5 ||
                  r.bottom > box.bottom + 0.5 ||
                  r.left < box.left - 0.5 ||
                  r.right > box.right + 0.5 ||
                  t.scrollWidth > t.offsetWidth + 1
                );
              })
              .map((t) => t.textContent!.trim()),
            h2: parseFloat(getComputedStyle(section.querySelector('h2')!).fontSize),
            h3: Array.from(section.querySelectorAll('h3'), (h) =>
              parseFloat(getComputedStyle(h).fontSize),
            ),
          };
        });

        console.log(`Mosaico ${lang} ${width}px: ${JSON.stringify(found)}`);
        expect(found.ratio).toBeCloseTo(4 / 3, 2);
        expect(found.textBelow).toBeGreaterThanOrEqual(-0.5);
        expect(found.overlays).toBe(0);
        expect(found.alpha).toBe(255);
        expect(found.contrast).toBeGreaterThanOrEqual(4.5);
        expect(found.cut).toEqual([]);
        expect(found.plain.contrast).toBeGreaterThanOrEqual(4.5);
        if (width >= 768) {
          // En la misma fila, la tarjeta sin foto no se estira: mide lo que su texto.
          expect(Math.abs(found.plain.top)).toBeLessThan(0.5);
          expect(Math.abs(found.plain.spare)).toBeLessThan(0.5);
          expect(found.plain.shorter).toBeGreaterThan(0);
        } else {
          // Apilada, conserva el minimo de 16/10.
          expect(found.plain.height).toBeGreaterThanOrEqual(((width - 32) * 10) / 16 - 0.5);
        }
        expect(found.h3).toEqual(width < 768 ? [24, 24] : [32, 32]);
        if (width < 768) for (const size of found.h3) expect(size).toBeLessThan(found.h2);
        else for (const size of found.h3) expect(size).toBeLessThanOrEqual(found.h2);
      });
    }
  });
}

// ─────────────── Mosaico desde `lg`: la foto llena la tarjeta y el texto va sobre el velo ───

for (const lang of ['es', 'en'] as const) {
  test.describe(`home mosaic from lg (${lang})`, () => {
    test.use({ locale: lang });

    for (const width of [1024, 1100, 1280]) {
      test(`the text stays readable over the veil even on a white photo at ${width}px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/', { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);

        const found = await page
          .locator('app-category-tabs a[href="/joyeria"]')
          .evaluate((card) => {
            const box = card.getBoundingClientRect();
            const media = card.querySelector('img')!.parentElement!.getBoundingClientRect();
            const veil = card.querySelector(':scope > span[aria-hidden="true"]')!;
            const lum = (c: number[]) => {
              const [r, g, b] = c.map((v) => {
                const s = v / 255;
                return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
              });
              return 0.2126 * r + 0.7152 * g + 0.0722 * b;
            };
            // Paradas del velo: 90% abajo, 75% a media altura y transparente arriba.
            const alpha = (f: number) => (f <= 0.5 ? 0.9 - 0.3 * f : 1.5 * (1 - f));
            const lines = Array.from(card.lastElementChild!.querySelectorAll('h3, span'), (t) => {
              const r = t.getBoundingClientRect();
              const a = alpha((box.bottom - r.top) / box.height);
              const bg = [44, 53, 40].map((v) => v * a + 255 * (1 - a));
              return {
                inside: r.top >= box.top - 0.5 && r.bottom <= box.bottom + 0.5,
                contrast: (lum([248, 250, 240]) + 0.05) / (lum(bg) + 0.05),
              };
            });
            return {
              fills: [media.width - box.width, media.height - box.height],
              veil: getComputedStyle(veil).display,
              image: getComputedStyle(veil).backgroundImage,
              lines,
            };
          });

        expect(Math.max(...found.fills.map(Math.abs))).toBeLessThan(1);
        expect(found.veil).toBe('block');
        expect(found.image).toContain('linear-gradient');
        expect(found.lines.length).toBeGreaterThanOrEqual(4);
        expect(found.lines.filter((l) => !l.inside)).toEqual([]);
        expect(Math.min(...found.lines.map((l) => l.contrast))).toBeGreaterThanOrEqual(4.5);
      });
    }
  });
}
