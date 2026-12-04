import { expect, test, type Page } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/**
 * Tarea 5.1 del change `jewelry-page`: `/joyeria` medida a 1440, 1024 y 390px.
 *
 * La base real tiene pocas piezas de relleno y su contenido cambia, asi que estos casos **no
 * afirman nombres, precios ni numero de piezas de Supabase**: interceptan las peticiones a
 * `rest/v1/products` y `rest/v1/categories` y sirven datos propios (guardian de
 * `catalog-data-model`). El ultimo caso carga la pagina sin interceptar nada y solo exige que
 * no haya errores de consola ni desbordamiento.
 */

// El navegador de prueba arranca en ingles; los textos de estos casos son los espanoles.
test.use({ locale: 'es-ES' });

const CATEGORIES = [
  { name: 'Pendientes', slug: 'pendientes', sort_order: 1 },
  { name: 'Colgantes', slug: 'colgantes', sort_order: 2 },
  { name: 'Pulseras', slug: 'pulseras', sort_order: 3 },
  { name: 'Earcuff', slug: 'earcuff', sort_order: 4 },
  { name: 'Chokers', slug: 'chokers', sort_order: 5 },
  { name: 'Anillos', slug: 'anillos', sort_order: 6 },
];

function piece(n: number, slug: string, badge: string | null = null) {
  const category = CATEGORIES.find((c) => c.slug === slug)!;
  return {
    id: `test-${n}`,
    name: `Pieza de prueba ${n}`,
    slug: `pieza-prueba-${n}`,
    description: n % 2 ? 'Descripcion de prueba' : '',
    price: 10 + n,
    is_customizable: false,
    badge,
    category: { name: category.name, slug: category.slug },
    collection: null,
    images: [],
  };
}

// 2 pendientes, 2 colgantes, 1 pulsera, 1 earcuff, 1 choker, 1 anillo (no se lista como filtro).
const PIECES = [
  piece(1, 'pendientes', 'Nuevo'),
  piece(2, 'pendientes'),
  piece(3, 'colgantes'),
  piece(4, 'colgantes'),
  piece(5, 'pulseras'),
  piece(6, 'earcuff'),
  piece(7, 'chokers'),
  piece(8, 'anillos'),
];

async function serve(page: Page, pieces = PIECES): Promise<void> {
  await stubVercelInsights(page);
  await page.route('**/rest/v1/products*', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(pieces) }),
  );
  await page.route('**/rest/v1/categories*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(CATEGORIES),
    }),
  );
}

async function open(page: Page, width: number, pieces = PIECES): Promise<void> {
  await serve(page, pieces);
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/joyeria', { waitUntil: 'networkidle' });
  await page.locator('app-jewelry-card').first().waitFor();
}

function measure(page: Page) {
  return page.evaluate(() => {
    const q = (s: string) => document.querySelector(s) as HTMLElement;
    const inner = q('app-jewelry > div');
    const grid = q('app-jewelry-card').parentElement!;
    const group = q('app-jewelry [role="group"]');
    const chips = Array.from(group.querySelectorAll<HTMLElement>('button'));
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
      chipCount: chips.length,
      chipRows: new Set(chips.map((c) => Math.round(rect(c).top))).size,
      chipMinH: Math.min(...chips.map((c) => rect(c).height)),
      chipsOverflow: group.scrollWidth - group.clientWidth,
      chipsOutside: chips.filter((c) => rect(c).right > rect(group).right + 0.5).length,
      ctaHeights: Array.from(document.querySelectorAll<HTMLElement>('app-jewelry-card a')).map(
        (a) => rect(a).height,
      ),
      bandHeight: rect(q('app-jewelry section a')).height,
      pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
      h1Count: document.querySelectorAll('h1').length,
      h1Size: getComputedStyle(q('h1')).fontSize,
    };
  });
}

for (const [width, cols] of [
  [1440, 4],
  [1280, 4],
  [1024, 3],
  [390, 1],
] as const) {
  test(`/joyeria at ${width}px lays out as design.md says`, async ({ page }) => {
    await open(page, width);
    const m = await measure(page);
    console.log(`Medidas a ${width}px: ${JSON.stringify(m)}`);

    expect(m.cols, 'columnas de la rejilla').toBe(cols);
    expect(m.firstRowCards, 'tarjetas en la primera fila').toBe(Math.min(cols, PIECES.length));
    expect(m.pageOverflow, 'desplazamiento horizontal').toBeLessThanOrEqual(0);
    expect(m.chipsOverflow, 'los filtros desbordan su contenedor').toBeLessThanOrEqual(0);
    expect(m.chipsOutside, 'filtros fuera del contenedor').toBe(0);
    expect(m.chipCount, 'Todos + 5 categorias de la lista; sin anillos').toBe(6);
    expect(m.chipMinH, 'filtros >= 24px (SC 2.5.8)').toBeGreaterThanOrEqual(24);
    expect(m.ctaHeights.length).toBe(PIECES.length);
    // Una sola linea: a 1280px la etiqueta se partia en dos y el boton medía 60. La variante
    // secundaria suma 2px de borde a los 44 del tamano `narrow`.
    for (const h of m.ctaHeights) expect(h, 'alto de «Pedir por WhatsApp»').toBeCloseTo(46, 0);
    expect(m.bandHeight, 'alto del enlace de la banda').toBeGreaterThanOrEqual(44);
    expect(m.h1Count).toBe(1);

    if (width === 1440) {
      expect(m.container).toBe(1200);
      expect(m.containerPadX).toBe(32);
      expect(m.gap).toBe(24);
      expect(m.h1Size).toBe('48px');
    }
    if (width === 390) {
      expect(m.chipRows, 'los filtros envuelven en varias filas').toBeGreaterThan(1);
      expect(m.h1Size).toBe('32px');
    }
  });
}

test('/joyeria aligns the order buttons to the foot of the cards whatever the text above', async ({
  page,
}) => {
  const uneven = [
    { ...piece(1, 'pendientes'), name: 'A', description: '' },
    {
      ...piece(2, 'pendientes'),
      name: 'Un nombre de pieza bastante largo que ocupa varias lineas de la tarjeta',
      description: 'Descripcion larga '.repeat(8),
    },
    { ...piece(3, 'pendientes'), name: 'Nombre medio de pieza', description: 'Corta' },
    { ...piece(4, 'pendientes'), name: 'B', description: '' },
  ];
  for (const width of [1440, 1280, 1024]) {
    await open(page, width, uneven);
    const rows = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('app-jewelry-card')).map((card) => {
        const a = card.querySelector('a')!.getBoundingClientRect();
        const article = card.querySelector('article')!.getBoundingClientRect();
        return { top: Math.round(article.top), a: a.bottom, article: article.bottom };
      }),
    );
    const firstRow = rows.filter((r) => r.top === rows[0].top);
    expect(firstRow.length, `tarjetas en la primera fila a ${width}px`).toBeGreaterThan(1);
    for (const r of firstRow) {
      expect(r.a, `boton en la misma altura a ${width}px`).toBeCloseTo(firstRow[0].a, 0);
      expect(r.article - r.a, 'el boton queda al pie de la tarjeta').toBeLessThanOrEqual(20);
    }
  }
});

test('/joyeria at 390px keeps the filters at least 8px apart', async ({ page }) => {
  await open(page, 390);
  const gaps = await page.evaluate(() => {
    const chips = Array.from(
      document.querySelectorAll<HTMLElement>('app-jewelry [role="group"] button'),
    ).map((c) => c.getBoundingClientRect());
    const out: number[] = [];
    for (let i = 0; i < chips.length; i++) {
      for (let j = i + 1; j < chips.length; j++) {
        const a = chips[i];
        const b = chips[j];
        const dx = Math.max(b.left - a.right, a.left - b.right);
        const dy = Math.max(b.top - a.bottom, a.top - b.bottom);
        out.push(Math.max(dx, dy));
      }
    }
    return Math.min(...out);
  });
  expect(gaps, 'separacion minima entre filtros').toBeGreaterThanOrEqual(8);
});

test('/joyeria filters: aria-pressed, filtering and back to «Todos»', async ({ page }) => {
  await open(page, 1440);
  const group = page.getByRole('group');
  const todos = group.getByRole('button', { name: 'Todos' });
  const pendientes = group.getByRole('button', { name: 'Pendientes' });
  const cards = page.locator('app-jewelry-card');

  await expect(todos).toHaveAttribute('aria-pressed', 'true');
  await expect(cards).toHaveCount(PIECES.length);

  await pendientes.click();
  await expect(pendientes).toHaveAttribute('aria-pressed', 'true');
  await expect(todos).toHaveAttribute('aria-pressed', 'false');
  await expect(cards).toHaveCount(2);

  await group.getByRole('button', { name: 'Pulseras' }).focus();
  await page.keyboard.press('Enter');
  await expect(cards).toHaveCount(1);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Space');
  await expect(cards).toHaveCount(1);

  await todos.click();
  await expect(todos).toHaveAttribute('aria-pressed', 'true');
  await expect(pendientes).toHaveAttribute('aria-pressed', 'false');
  await expect(cards).toHaveCount(PIECES.length);
});

test('/joyeria shows a visible focus ring on every filter and link when tabbing', async ({
  page,
}) => {
  await open(page, 1440);
  const seen = new Map<string, { style: string; width: number }>();
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || !el.closest('app-jewelry')) return null;
      const cs = getComputedStyle(el);
      const kind = el.closest('[role="group"]')
        ? `filter:${el.textContent!.trim()}`
        : el.closest('app-jewelry-card')
          ? `order:${el.closest('app-jewelry-card')!.querySelector('h3')!.textContent!.trim()}`
          : `band:${el.textContent!.trim()}`;
      return { kind, style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
    });
    if (info) seen.set(info.kind, { style: info.style, width: info.width });
  }
  const kinds = [...seen.keys()];
  expect(kinds.filter((k) => k.startsWith('filter:')).length, 'filtros alcanzados').toBe(6);
  expect(kinds.filter((k) => k.startsWith('order:')).length, 'enlaces de pedido alcanzados').toBe(
    PIECES.length,
  );
  expect(kinds.filter((k) => k.startsWith('band:')).length, 'enlace de la banda').toBe(1);
  for (const [kind, ring] of seen) {
    expect(ring.style, `anillo de ${kind}`).not.toBe('none');
    expect(ring.width, `grosor del anillo de ${kind}`).toBeGreaterThanOrEqual(2);
  }
});

test('/joyeria keeps the header, error alert and contact band when the read fails', async ({
  page,
}) => {
  await stubVercelInsights(page);
  await page.route('**/rest/v1/products*', (route) =>
    route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"boom"}' }),
  );
  await page.route('**/rest/v1/categories*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(CATEGORIES),
    }),
  );
  await page.goto('/joyeria', { waitUntil: 'networkidle' });
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('app-jewelry-card')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('app-jewelry section a')).toHaveAttribute('href', '/contacto');
});

test('/joyeria with the real database has no console errors nor horizontal scroll', async ({
  page,
}) => {
  await stubVercelInsights(page);
  const errors: string[] = [];
  const failures: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => failures.push(e.message));
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/joyeria', { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `desbordamiento a ${width}px`).toBeLessThanOrEqual(0);
  }
  expect(failures).toEqual([]);
  expect(errors).toEqual([]);
});
