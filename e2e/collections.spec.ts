import { expect, test, type Locator, type Page } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/**
 * Tarea 3.1 del change `collections-update`: `/colecciones` sobre el servidor construido.
 *
 * `rest/v1/collections` se intercepta siempre y se sirven datos propios (guardian de
 * `catalog-data-model`): ningun caso afirma nombres, descripciones ni piezas de Supabase.
 */
const PAGE = '/colecciones';

/**
 * Nombre accesible de «Anadir a la cesta» en una pieza. El `<span class="sr-only">` esta fuera del
 * flujo y Chrome lo separa con un espacio antes de los dos puntos.
 */
const addName = (action: string, name: string) => new RegExp(`^${action} ?: ${name}$`);

/** PNG de 1x1, para que las fotos de los datos propios carguen sin salir a la red. */
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);
const PHOTOS = 'https://photos.example.test';
const SIGNED = `${PHOTOS}/storage/v1/object/sign/products/uno.png?token=fixture`;
const PLAIN = `${PHOTOS}/storage/v1/object/public/products/tres.png`;

function piece(id: string, name: string, url?: string) {
  return {
    id,
    name,
    slug: id,
    description: '',
    price: 12.5,
    is_customizable: false,
    badge: null,
    category: { name: 'Pendientes', slug: 'pendientes' },
    collection: null,
    images: url ? [{ url, is_primary: true, sort_order: 1 }] : [],
  };
}

const FIRST = 'Serie de prueba uno';
const SECOND = 'Serie de prueba con un nombre bastante largo';
const DB_DESCRIPTION = 'Descripción de la base para una colección sin traducción.';

/**
 * La primera usa un `slug` con traduccion y la segunda uno sin ella. La tercera no tiene piezas.
 */
const CATALOGUE = [
  {
    id: 'col-1',
    name: FIRST,
    slug: 'ethereal-petals',
    description: 'Texto de la base que la traducción tapa.',
    products: [
      piece('p-1', 'Pendientes de prueba', SIGNED),
      piece('p-2', 'Colgante de prueba con un nombre muy largo para varias líneas'),
    ],
  },
  {
    id: 'col-2',
    name: SECOND,
    slug: 'coleccion-de-prueba',
    description: DB_DESCRIPTION,
    products: [piece('p-3', 'Pulsera de prueba', PLAIN)],
  },
  {
    id: 'col-3',
    name: 'Serie vacía de prueba',
    slug: 'serie-vacia',
    description: '',
    products: [],
  },
];

const ES = {
  title: 'Colecciones seleccionadas',
  empty: 'No hay colecciones disponibles en este momento.',
  error: 'No hemos podido cargar las colecciones. Inténtalo de nuevo en unos minutos.',
  translated: /Una colección inspirada en la belleza efímera de la primavera/,
};

async function serve(page: Page, body: unknown = CATALOGUE, status = 200): Promise<string[]> {
  const photos: string[] = [];
  await stubVercelInsights(page);
  await page.route('**/rest/v1/collections*', (route) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify(body),
    }),
  );
  await page.route(`${PHOTOS}/**`, (route) => {
    photos.push(route.request().url());
    return route.fulfill({ status: 200, contentType: 'image/png', body: PIXEL });
  });
  return photos;
}

async function open(page: Page, width = 1280): Promise<string[]> {
  const photos = await serve(page);
  await page.setViewportSize({ width, height: 900 });
  await page.goto(PAGE, { waitUntil: 'networkidle' });
  await page.locator('app-collection-chapter').first().waitFor();
  return photos;
}

const chapters = (page: Page) => page.locator('app-collection-chapter');
const toggle = (chapter: Locator) => chapter.locator('button[aria-expanded]');
const pageOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

/** Tabula desde el principio hasta enfocar `target`, para que aplique `:focus-visible`. */
async function tabTo(page: Page, target: Locator): Promise<void> {
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(target).toBeFocused();
}

test.describe(`${PAGE} (es)`, () => {
  test.use({ locale: 'es-ES' });

  test('the server document has the header and does not claim there are no collections', async ({
    request,
  }) => {
    const body = await (await request.get(PAGE, { headers: { 'accept-language': 'es' } })).text();

    expect(body).toContain(ES.title);
    expect(body).toContain('las formas orgánicas se funden');
    expect(body).not.toContain(ES.empty);
  });

  test('shows one numbered chapter per collection with pieces, and its texts', async ({ page }) => {
    const photos = await open(page);

    await expect(page.locator('app-collections h1')).toHaveText(ES.title);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(chapters(page)).toHaveCount(2);
    await expect(page.locator('app-collection-chapter h2')).toHaveText([FIRST, SECOND]);
    await expect(chapters(page).nth(0)).toContainText('Capítulo I');
    await expect(chapters(page).nth(1)).toContainText('Capítulo II');
    await expect(chapters(page).nth(0)).toContainText(ES.translated);
    await expect(chapters(page).nth(0)).not.toContainText('Texto de la base');
    await expect(chapters(page).nth(1)).toContainText(DB_DESCRIPTION);
    await expect(page.locator('app-product-card')).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);

    await expect(chapters(page).nth(0).locator('img')).toHaveAttribute(
      'alt',
      `Foto de la pieza «Pendientes de prueba», de la colección «${FIRST}»`,
    );
    // La direccion firmada de los datos se pide por la publica, sin token.
    await chapters(page).nth(1).scrollIntoViewIfNeeded();
    await expect
      .poll(() => [...new Set(photos)].sort())
      .toEqual([`${PHOTOS}/storage/v1/object/public/products/uno.png`, PLAIN].sort());
  });

  for (const width of [1440, 1024]) {
    test(`alternates the side of the photo at ${width}px`, async ({ page }) => {
      await open(page, width);

      for (const [index, photoFirst] of [
        [0, true],
        [1, false],
      ] as const) {
        const photo = (await chapters(page).nth(index).locator('app-card-media').boundingBox())!;
        const title = (await chapters(page).nth(index).locator('h2').boundingBox())!;
        expect(photo.x < title.x, `lado de la foto en el capitulo ${index + 1}`).toBe(photoFirst);
        // En paralelo, no apilados.
        expect(title.y).toBeLessThan(photo.y + photo.height);
      }
      expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
    });
  }

  test('puts the photo first in both chapters at 390px', async ({ page }) => {
    await open(page, 390);

    for (const index of [0, 1]) {
      const photo = (await chapters(page).nth(index).locator('app-card-media').boundingBox())!;
      const title = (await chapters(page).nth(index).locator('h2').boundingBox())!;
      expect(title.y, `capitulo ${index + 1}`).toBeGreaterThanOrEqual(photo.y + photo.height);
    }
    expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
  });

  test('opens and closes the pieces from the keyboard, keeping the focus', async ({ page }) => {
    await open(page);
    const button = toggle(chapters(page).nth(0));
    const other = toggle(chapters(page).nth(1));

    await expect(button).toHaveAccessibleName(`Ver las piezas de ${FIRST}`);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    const panel = page.locator(`[id="${await button.getAttribute('aria-controls')}"]`);
    await expect(panel).toHaveCount(1);
    // 44px con un nombre que cabe en una linea; uno largo parte en dos y el boton crece.
    expect((await button.boundingBox())!.height).toBeCloseTo(44, 0);
    expect((await other.boundingBox())!.height).toBeGreaterThanOrEqual(44);

    await tabTo(page, button);
    const outline = await button.evaluate((el) => {
      const style = getComputedStyle(el);
      return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
    });
    expect(outline.style).not.toBe('none');
    expect(outline.width).toBeGreaterThan(0);

    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(button).toHaveAccessibleName(`Ocultar las piezas de ${FIRST}`);
    await expect(button).toBeFocused();
    await expect(panel.locator('app-product-card')).toHaveCount(2);
    // Cada coleccion es independiente.
    await expect(other).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('app-product-card')).toHaveCount(2);

    // Las piezas quedan justo despues del boton en el recorrido.
    await page.keyboard.press('Tab');
    await expect(
      panel.getByRole('button', { name: addName('Añadir a la cesta', 'Pendientes de prueba') }),
    ).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(button).toBeFocused();

    await page.keyboard.press('Space');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
    await expect(page.locator('app-product-card')).toHaveCount(0);
    await expect(panel).toHaveCount(1);
  });

  for (const motion of ['no-preference', 'reduce'] as const) {
    test(`brings the revealed pieces into view at 1280x800 (motion: ${motion})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: motion });
      await open(page);
      await page.setViewportSize({ width: 1280, height: 800 });
      const first = chapters(page).nth(0);
      const cover = (await first.locator('app-card-media').boundingBox())!;
      expect(cover.height).toBeLessThanOrEqual(620);
      const button = toggle(first);
      await tabTo(page, button);

      await page.keyboard.press('Enter');

      const card = first.locator('app-product-card').first();
      await expect(card).toBeInViewport({ ratio: 0.75 });
      await expect(button).toBeFocused();
      // Lo enfocado queda por debajo de la cabecera fija.
      const header = (await page.locator('app-navbar header').boundingBox())!;
      expect((await button.boundingBox())!.y).toBeGreaterThanOrEqual(header.height);

      // Cerrar no desplaza por su cuenta: el boton sigue en pantalla y enfocado.
      await page.keyboard.press('Enter');
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(button).toBeFocused();
      await expect(button).toBeInViewport();
    });
  }

  for (const [locale, show, hide] of [
    ['es', 'Ver las piezas de', 'Ocultar las piezas de'],
    ['en', 'Show the pieces in', 'Hide the pieces in'],
  ]) {
    test(`keeps the toggle within two lines and the same height at 768px (${locale})`, async ({
      page,
    }) => {
      await serve(page, [
        { ...CATALOGUE[0], name: 'Ethereal Petals' },
        { ...CATALOGUE[1], name: 'Oceanic Depths' },
      ]);
      await page.setViewportSize({ width: 768, height: 900 });
      await page.goto(PAGE, { waitUntil: 'networkidle' });
      if (locale === 'en') {
        await page.getByRole('button', { name: /cambiar a ingl|switch to english/i }).click();
      }

      for (const [index, name] of ['Ethereal Petals', 'Oceanic Depths'].entries()) {
        const button = toggle(chapters(page).nth(index));
        await expect(button).toHaveAccessibleName(`${show} ${name}`);
        const closed = (await button.boundingBox())!.height;
        // Dos lineas de 16px mas 28px de relleno (y 2px de borde en el secundario).
        expect(closed).toBeGreaterThanOrEqual(44);
        expect(closed).toBeLessThanOrEqual(62.5);

        await button.focus();
        await page.keyboard.press('Enter');
        await expect(button).toHaveAccessibleName(`${hide} ${name}`);
        await expect(button).toBeFocused();
        expect((await button.boundingBox())!.height).toBeCloseTo(closed, 1);
      }
      expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
    });
  }

  test('keeps a single outline with every collection open', async ({ page }) => {
    await open(page);
    for (const index of [0, 1]) await toggle(chapters(page).nth(index)).click();
    await expect(page.locator('app-product-card')).toHaveCount(3);

    const levels = await page
      .locator('app-collections :is(h1, h2, h3, h4, h5, h6)')
      .evaluateAll((nodes) => nodes.map((n) => Number(n.tagName[1])));
    expect(levels).toEqual([1, 2, 3, 3, 2, 3]);
  });

  test('adds a revealed piece to the cart and confirms it', async ({ page }) => {
    await open(page);
    await toggle(chapters(page).nth(0)).click();
    const add = page.getByRole('button', {
      name: addName('Añadir a la cesta', 'Pendientes de prueba'),
    });
    expect((await add.boundingBox())!.height).toBeCloseTo(44, 0);

    await add.click();

    await expect(page.locator('app-cart-notice')).toContainText(
      '«Pendientes de prueba» añadida a la cesta. Llevas 1.',
    );
    await expect(add).toBeFocused();
    await expect(page.locator('app-cart-notice a')).toHaveAttribute('href', '/carrito');
    await expect(page.locator('app-navbar button[aria-label^="Cesta"]')).toHaveAccessibleName(/1/);
    const stored = await page.evaluate(() => localStorage.getItem('sublime.cart.v1'));
    expect(JSON.parse(stored!).lines).toEqual([
      expect.objectContaining({ quantity: 1, source: 'catalogue' }),
    ]);
  });

  test('announces a failed request as an error, not as an empty catalogue', async ({ page }) => {
    await serve(page, { message: 'fixture failure' }, 500);
    await page.goto(PAGE, { waitUntil: 'networkidle' });

    await expect(page.locator('app-collections').getByRole('alert')).toHaveText(ES.error);
    await expect(page.locator('app-collections h1')).toHaveText(ES.title);
    await expect(page.locator('app-collections')).not.toContainText(ES.empty);
    await expect(chapters(page)).toHaveCount(0);
  });

  test('says there are no collections when none has pieces', async ({ page }) => {
    await serve(page, [CATALOGUE[2]]);
    await page.goto(PAGE, { waitUntil: 'networkidle' });

    await expect(page.locator('app-collections')).toContainText(ES.empty);
    await expect(page.locator('app-collections h1')).toHaveText(ES.title);
    await expect(page.locator('app-collections').getByRole('alert')).toHaveCount(0);
    await expect(chapters(page)).toHaveCount(0);
  });

  test('does not overflow at 320px, closed, open or with the notice', async ({ page }) => {
    await open(page, 320);
    expect(await pageOverflow(page), 'contraida').toBeLessThanOrEqual(0);

    for (const index of [0, 1]) await toggle(chapters(page).nth(index)).click();
    await expect(page.locator('app-product-card')).toHaveCount(3);
    expect(await pageOverflow(page), 'desplegada').toBeLessThanOrEqual(0);

    await page
      .getByRole('button', { name: addName('Añadir a la cesta', 'Pulsera de prueba') })
      .click();
    await expect(page.locator('app-cart-notice')).toContainText('Pulsera de prueba');
    expect(await pageOverflow(page), 'con aviso').toBeLessThanOrEqual(0);

    // Ni la caja de la pagina: `overflow` oculto en un antepasado taparia un desborde.
    const outside = await page.evaluate(
      () =>
        Array.from(document.querySelectorAll('app-collections *:not(.sr-only)'))
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 1 && (r.left < -0.5 || r.right > window.innerWidth + 0.5))
          .length,
    );
    expect(outside, 'elementos fuera de la pantalla').toBe(0);
  });
});

test.describe(`${PAGE} (en)`, () => {
  test.use({ locale: 'en-US' });

  test('speaks English, keeps the names and falls back to the catalogue description', async ({
    page,
  }) => {
    await open(page);
    const first = chapters(page).nth(0);

    await expect(page).toHaveTitle('Collections | Sublime');
    await expect(page.locator('app-collections h1')).toHaveText('Selected Collections');
    await expect(page.locator('app-collection-chapter h2')).toHaveText([FIRST, SECOND]);
    await expect(first).toContainText('Chapter I');
    await expect(first).toContainText(/A collection inspired by the fleeting beauty of spring/);
    await expect(chapters(page).nth(1)).toContainText(DB_DESCRIPTION);
    await expect(first.locator('img')).toHaveAttribute(
      'alt',
      `Photo of the piece "Pendientes de prueba", from the ${FIRST} collection`,
    );

    const button = toggle(first);
    await expect(button).toHaveAccessibleName(`Show the pieces in ${FIRST}`);
    await button.click();
    await expect(button).toHaveAccessibleName(`Hide the pieces in ${FIRST}`);
    await expect(first).toContainText('Photo coming soon');
    await page
      .getByRole('button', { name: addName('Add to cart', 'Pendientes de prueba') })
      .click();
    await expect(page.locator('app-cart-notice')).toContainText(
      '“Pendientes de prueba” added to your cart. You have 1.',
    );
  });

  test('announces a failed request in English', async ({ page }) => {
    await serve(page, { message: 'fixture failure' }, 500);
    await page.goto(PAGE, { waitUntil: 'networkidle' });

    await expect(page.locator('app-collections').getByRole('alert')).toHaveText(
      'We could not load the collections. Please try again in a few minutes.',
    );
    await expect(page.locator('app-collections')).not.toContainText(
      'There are no collections available right now.',
    );
  });
});

test.describe(`${PAGE} cover, language switch and hydration`, () => {
  test.use({ locale: 'es-ES' });

  const COVERLESS = [
    {
      ...CATALOGUE[0],
      products: [piece('p-0', 'Pieza sin foto'), piece('p-9', 'Pieza con foto', PLAIN)],
    },
  ];

  test('takes the cover from the next piece when the first one has no photo', async ({ page }) => {
    await serve(page, COVERLESS);
    await page.goto(PAGE, { waitUntil: 'networkidle' });

    const cover = chapters(page).nth(0).locator('app-card-media img');
    await expect(cover).toHaveCount(1);
    await expect(cover).toHaveAttribute('src', PLAIN);
    await expect(cover).toHaveAttribute('alt', new RegExp('«Pieza con foto»'));
  });

  test('keeps a collection open when the language changes', async ({ page }) => {
    await open(page);
    const button = toggle(chapters(page).nth(0));
    await button.click();

    await page.getByRole('button', { name: /switch to english|cambiar a ingl/i }).click();

    await expect(button).toHaveAccessibleName(`Hide the pieces in ${FIRST}`);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle(chapters(page).nth(1))).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('app-product-card')).toHaveCount(2);
    await expect(chapters(page).nth(0)).toContainText(
      /A collection inspired by the fleeting beauty of spring/,
    );
    await expect(chapters(page).nth(1)).toContainText(DB_DESCRIPTION);
  });

  // Solo en un build de desarrollo (`npm run build:dev`): produccion no emite estos avisos.
  test('@dev hydrates, opens and adds with no hydration mismatch or console error', async ({
    page,
  }) => {
    const messages: { type: string; text: string }[] = [];
    page.on('console', (m) => messages.push({ type: m.type(), text: m.text() }));
    page.on('pageerror', (e) => messages.push({ type: 'error', text: e.message }));

    await open(page);
    expect(
      messages.some((m) => m.text.includes('Angular is running in development mode')),
      'necesita `npm run build:dev`',
    ).toBe(true);
    await toggle(chapters(page).nth(0)).click();
    await page
      .getByRole('button', { name: addName('Añadir a la cesta', 'Pendientes de prueba') })
      .click();
    await expect(page.locator('app-cart-notice')).toContainText('Pendientes de prueba');

    // NG050x: hidratacion. El aviso de preconnect (NG02956) depende del origen de las fotos y
    // sale tambien en `/joyeria`: no es de lo que se comprueba aqui.
    const bad = messages.filter((m) => m.type === 'error' || /NG050[0-6]/.test(m.text));
    expect(bad).toEqual([]);
  });
});
