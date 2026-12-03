import { expect, test, type Page } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/**
 * Tarea 3.2 del change `stock-page-update`: `/stock` medida a 1440, 1024 y 390px.
 *
 * La base real tiene pocas piezas de relleno y su contenido cambia, asi que estos casos **no
 * afirman nombres, precios ni numero de piezas de Supabase**: interceptan `rest/v1/stock_items`
 * y sirven datos propios (guardian de `catalog-data-model`).
 */

// El navegador de prueba arranca en ingles; los textos de estos casos son los espanoles.
test.use({ locale: 'es-ES' });

function unit(n: number, badge: string | null = null) {
  return {
    id: `unit-${n}`,
    status: 'available',
    product: {
      id: `test-${n}`,
      name: `Pieza de prueba ${n}`,
      slug: `pieza-prueba-${n}`,
      description: '',
      price: 10 + n,
      is_customizable: false,
      badge,
      category: null,
      collection: n % 2 ? { name: 'Serie de prueba', slug: 'serie-de-prueba' } : null,
      images: [],
    },
  };
}

const UNITS = [1, 2, 3, 4, 5].map((n) => unit(n, n === 1 ? 'Nuevo' : null));

async function serve(page: Page, units = UNITS): Promise<void> {
  await stubVercelInsights(page);
  await page.route('**/rest/v1/stock_items*', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(units) }),
  );
}

async function open(page: Page, width: number): Promise<void> {
  await serve(page);
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/stock', { waitUntil: 'networkidle' });
  await page.locator('app-product-card').first().waitFor();
}

function measure(page: Page) {
  return page.evaluate(() => {
    const q = (s: string) => document.querySelector(s) as HTMLElement;
    const inner = q('app-stock > div');
    const grid = q('app-product-card').parentElement!;
    const rect = (e: Element) => e.getBoundingClientRect();
    const cs = getComputedStyle(grid);
    return {
      container: rect(inner).width,
      containerPadX: parseFloat(getComputedStyle(inner).paddingLeft),
      cols: cs.gridTemplateColumns.split(' ').length,
      gap: parseFloat(cs.columnGap),
      firstRowCards: Array.from(grid.children).filter(
        (c) => Math.abs(rect(c).top - rect(grid.children[0]).top) < 1,
      ).length,
      cardInteractive: document.querySelectorAll(
        'app-stock app-product-card :is(a, button, [tabindex])',
      ).length,
      addHeights: Array.from(
        document.querySelectorAll('app-stock app-product-card button'),
        (b) => rect(b).height,
      ),
      bandHeight: rect(q('app-stock section a')).height,
      pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
      h1Count: document.querySelectorAll('h1').length,
      h1Size: getComputedStyle(q('h1')).fontSize,
    };
  });
}

for (const [width, cols] of [
  [1440, 4],
  [1024, 3],
  [390, 1],
] as const) {
  test(`/stock at ${width}px lays out as design.md says`, async ({ page }) => {
    await open(page, width);
    const m = await measure(page);
    console.log(`Medidas a ${width}px: ${JSON.stringify(m)}`);

    expect(m.cols, 'columnas de la rejilla').toBe(cols);
    expect(m.firstRowCards, 'tarjetas en la primera fila').toBe(Math.min(cols, UNITS.length));
    expect(m.pageOverflow, 'desplazamiento horizontal').toBeLessThanOrEqual(0);
    // Exactamente 44: el CTA es un ancla con las clases del primitivo, no un boton.
    expect(m.bandHeight, 'alto del enlace de la banda').toBeCloseTo(44, 0);
    // La unica accion de cada tarjeta es «Anadir a la cesta» (change `cart-whatsapp-checkout`).
    expect(m.cardInteractive, 'una accion por tarjeta').toBe(UNITS.length);
    expect(m.addHeights.length).toBe(UNITS.length);
    for (const h of m.addHeights) expect(h, 'alto de «Añadir a la cesta»').toBeCloseTo(44, 0);
    expect(m.h1Count).toBe(1);

    if (width === 1440) {
      expect(m.container).toBe(1200);
      expect(m.containerPadX).toBe(32);
      expect(m.gap).toBe(24);
      expect(m.h1Size).toBe('48px');
    }
    if (width === 390) {
      expect(m.h1Size).toBe('32px');
    }
  });
}

/**
 * Piezas con nombres de distinta longitud y una sin coleccion: el precio debe quedar al pie, a
 * la misma distancia del borde inferior de su tarjeta en todas las tarjetas de una fila.
 */
const NAMES = [
  'Anillo',
  'Colgante de resina botanica con flores prensadas y un nombre muy largo para varias lineas',
  'Pendientes de flor',
  'Pulsera artesanal de resina transparente con helechos',
  'Broche',
];

for (const width of [1440, 1024, 390]) {
  test(`/stock aligns the price at the foot of every card at ${width}px`, async ({ page }) => {
    const units = NAMES.map((name, i) => {
      const u = unit(i + 1);
      u.product.name = name;
      u.product.collection = i === 0 ? null : u.product.collection;
      return u;
    });
    await serve(page, units);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/stock', { waitUntil: 'networkidle' });
    await page.locator('app-product-card').first().waitFor();

    const cards = await page.evaluate(() =>
      Array.from(document.querySelectorAll('app-stock app-product-card')).map((host) => {
        const card = host.querySelector('article')!.getBoundingClientRect();
        const price = host.querySelector('p.text-deep-moss')!.getBoundingClientRect();
        const body = host.querySelector('h3')!.parentElement!.getBoundingClientRect();
        return {
          top: Math.round(card.top),
          fromBottom: Math.round((card.bottom - price.bottom) * 10) / 10,
          inside: price.top >= body.top && price.bottom <= card.bottom,
        };
      }),
    );
    console.log(`Precio al pie a ${width}px: ${JSON.stringify(cards)}`);

    expect(cards.length).toBe(NAMES.length);
    expect(cards.every((c) => c.inside), 'precio dentro de la tarjeta').toBe(true);
    for (const row of new Set(cards.map((c) => c.top))) {
      const same = cards.filter((c) => c.top === row);
      for (const c of same) {
        expect(c.fromBottom, `fila ${row}`).toBeCloseTo(same[0].fromBottom, 0);
      }
    }
  });
}

test('/stock tabs through the add buttons to the band link with a visible focus ring', async ({ page }) => {
  await open(page, 1440);
  const seen: { kind: string; style: string; width: number }[] = [];
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || !el.closest('app-stock')) return null;
      const cs = getComputedStyle(el);
      return {
        kind: el.closest('app-product-card') ? 'card' : `band:${el.getAttribute('href')}`,
        style: cs.outlineStyle,
        width: parseFloat(cs.outlineWidth),
      };
    });
    if (info) seen.push(info);
  }
  expect([...new Set(seen.map((s) => s.kind))], 'tarjetas y, despues, la banda').toEqual([
    'card',
    'band:/personaliza',
  ]);
  for (const stop of seen) {
    expect(stop.style, `anillo de ${stop.kind}`).not.toBe('none');
    expect(stop.width, `grosor del anillo de ${stop.kind}`).toBeGreaterThanOrEqual(2);
  }
});

test('/stock keeps the header, error alert and band when the read fails', async ({ page }) => {
  await stubVercelInsights(page);
  await page.route('**/rest/v1/stock_items*', (route) =>
    route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"boom"}' }),
  );
  await page.goto('/stock', { waitUntil: 'networkidle' });
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('app-product-card')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('app-stock section a')).toHaveAttribute('href', '/personaliza');
  await expect(page.getByText('No hay piezas disponibles')).toHaveCount(0);
});

test('/stock shows the empty message and the band when nothing is available', async ({ page }) => {
  await serve(page, []);
  await page.goto('/stock', { waitUntil: 'networkidle' });
  await expect(page.getByText('No hay piezas disponibles en este momento.')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('app-stock section a')).toBeVisible();
});

test('/stock with the real database has no console errors nor horizontal scroll', async ({
  page,
}) => {
  await stubVercelInsights(page);
  const errors: string[] = [];
  const failures: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => failures.push(e.message));
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/stock', { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `desbordamiento a ${width}px`).toBeLessThanOrEqual(0);
  }
  expect(failures).toEqual([]);
  expect(errors).toEqual([]);
});
