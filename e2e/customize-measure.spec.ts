import { expect, test, type Page } from '@playwright/test';

/**
 * Medidas de `customize-redesign`: `/personaliza` **medida** en el navegador. Cosas
 * que Karma no puede ver sin un navegador de verdad y un servidor real:
 *
 * - el contraste **calculado** (SC 1.4.3 para el texto, SC 1.4.11 para el borde de los controles
 *   y el anillo de foco) sobre los colores que el navegador computa, no sobre los que dice el
 *   CSS: el fondo de cada texto se compone subiendo por los ancestros hasta uno opaco;
 * - la maquetacion a 1280px y 390px: rejilla, columna lateral y objetivos tactiles.
 *
 * Playwright navega con `Accept-Language: en-US`, asi que la pagina sale en ingles.
 */

type Rgb = [number, number, number];

interface ContrastRow {
  viewport: number;
  kind: 'text' | 'control-border' | 'focus-ring';
  sample: string;
  fg: string;
  bg: string;
  size: number;
  weight: number;
  required: number;
  ratio: number;
}

/**
 * Mide el contraste de todo lo que pinta `app-customize`. Va dentro de la pagina porque solo
 * ahi existen los colores computados y el lienzo que los normaliza (`oklab`, `color-mix`...).
 */
async function measureContrast(page: Page): Promise<Omit<ContrastRow, 'viewport'>[]> {
  return page.evaluate(() => {
    type RGBA = [number, number, number, number];
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const parse = (css: string): RGBA => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = '#000';
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a / 255];
    };
    const over = (top: RGBA, under: Rgb): Rgb => [
      top[0] * top[3] + under[0] * (1 - top[3]),
      top[1] * top[3] + under[1] * (1 - top[3]),
      top[2] * top[3] + under[2] * (1 - top[3]),
    ];
    const lin = (c: number): number => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    const lum = (c: Rgb): number => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
    const ratio = (a: Rgb, b: Rgb): number => {
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    const hex = (c: Rgb): string =>
      '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

    /** Fondo opaco de `el`: capas de `background-color` de abajo arriba hasta el lienzo blanco. */
    const backdrop = (el: Element | null): Rgb => {
      const layers: RGBA[] = [];
      for (let node = el; node; node = node.parentElement) {
        const c = parse(getComputedStyle(node).backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] === 1) break;
      }
      return layers.reduceRight<Rgb>((under, layer) => over(layer, under), [255, 255, 255]);
    };
    const flat = (css: string, under: Rgb): Rgb => over(parse(css), under);

    const root = document.querySelector('app-customize')!;
    const rows: Omit<ContrastRow, 'viewport'>[] = [];
    const sampleOf = (el: Element, text: string): string =>
      `${el.tagName.toLowerCase()}: ${text.replace(/\s+/g, ' ').trim().slice(0, 38)}`;

    const push = (
      kind: ContrastRow['kind'],
      sample: string,
      fg: Rgb,
      bg: Rgb,
      size: number,
      weight: number,
      required: number,
    ): void => {
      rows.push({
        kind,
        sample,
        fg: hex(fg),
        bg: hex(bg),
        size,
        weight,
        required,
        ratio: Math.round(ratio(fg, bg) * 100) / 100,
      });
    };

    // 1. Texto (SC 1.4.3): cada elemento visible con texto propio.
    for (const el of Array.from(root.querySelectorAll('*'))) {
      const own = Array.from(el.childNodes)
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent ?? '')
        .join('')
        .trim();
      if (!own) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) continue; // `sr-only`
      const s = getComputedStyle(el);
      const size = parseFloat(s.fontSize);
      const weight = parseInt(s.fontWeight, 10);
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const bg = backdrop(el);
      push('text', sampleOf(el, own), flat(s.color, bg), bg, size, weight, large ? 3 : 4.5);
    }

    // 2. Texto que no es un nodo de texto: valor y marcador del area de texto.
    const area = root.querySelector('textarea')!;
    const as = getComputedStyle(area);
    const areaBg = backdrop(area);
    push(
      'text',
      'textarea: placeholder',
      flat(getComputedStyle(area, '::placeholder').color, areaBg),
      areaBg,
      parseFloat(as.fontSize),
      400,
      4.5,
    );
    push(
      'text',
      'textarea: valor escrito',
      flat(as.color, areaBg),
      areaBg,
      parseFloat(as.fontSize),
      400,
      4.5,
    );

    // 3. Limite de los controles (SC 1.4.11): contra el fondo del que se separan. Las opciones sin
    //    marcar y, en las muestras, tambien el circulo de color (el claro y el transparente).
    const borderOf = (name: string, el: Element): void => {
      const outside = backdrop(el.parentElement);
      const color = flat(getComputedStyle(el).borderTopColor, outside);
      push('control-border', name, color, outside, 0, 0, 3);
    };
    const unmarked = Array.from(root.querySelectorAll('input[type="radio"]:not(:checked) + span'));
    for (const card of unmarked) {
      borderOf(`opcion sin marcar: ${card.textContent?.trim().slice(0, 20)}`, card);
      const dot = card.querySelector('span[aria-hidden="true"].rounded-full');
      if (dot) borderOf(`muestra: ${card.textContent?.trim().slice(0, 20)}`, dot);
    }
    borderOf('campo nombre: borde', root.querySelector('#customize-name')!);
    borderOf('campo telefono: borde', root.querySelector('#customize-phone')!);
    borderOf('area de texto: borde', area);
    return rows;
  });
}

interface StateRow {
  what: string;
  unchecked: string;
  checked: string;
}

/** Lo que cambia entre una tarjeta marcada y una sin marcar, en valores computados. */
async function measureCardStates(page: Page) {
  return page.evaluate(() => {
    const read = (selector: string) => {
      const el = document.querySelector(selector)!;
      const s = getComputedStyle(el);
      return {
        border: s.borderTopColor,
        borderWidth: s.borderTopWidth,
        fill: s.backgroundColor,
        shadow: s.boxShadow,
      };
    };
    return {
      unchecked: read('input[type="radio"]:not(:checked) + span'),
      checked: read('input[type="radio"]:checked + span'),
    };
  });
}

async function openCustomize(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/personaliza', { waitUntil: 'networkidle' });
}

/** Un clic en el titulo (no enfocable) fija el punto de partida: el siguiente Tab cae en el grupo. */
async function startAtTheTop(page: Page): Promise<void> {
  await page.locator('h1').click();
}

/** Describe el elemento enfocado: lo bastante para comparar un orden. */
async function focused(page: Page): Promise<string> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el) return 'none';
    const type = el.getAttribute('type');
    const value = el.getAttribute('value');
    return [el.tagName.toLowerCase(), type, value, el.id || null].filter(Boolean).join(':');
  });
}

/** Las tarjetas y el boton llevan `transition-all duration-300`: se espera a que acabe antes de medir. */
async function settle(page: Page): Promise<void> {
  await page.waitForTimeout(450);
}

function printTable(title: string, rows: object[]): void {
  console.log(`\n${title}`);
  for (const r of rows) console.log('  ' + Object.values(r).join(' | '));
}

// ---------------------------------------------------------------------------------------------
// Contraste
// ---------------------------------------------------------------------------------------------

for (const width of [1280, 390]) {
  test(`contrast at ${width}px: every text >= 4.5:1 (3:1 large) and control borders >= 3:1`, async ({
    page,
  }) => {
    await openCustomize(page, width);
    await page.locator('app-customize button[aria-expanded]').click(); // los 31 colores a la vista
    await settle(page);
    const rows = await measureContrast(page);
    printTable(
      `Contraste a ${width}px (${rows.length} filas): clase | muestra | fg | bg | px | peso | pide | hay`,
      rows.map((r) => ({
        k: r.kind,
        s: r.sample,
        fg: r.fg,
        bg: r.bg,
        px: r.size,
        w: r.weight,
        need: r.required,
        ratio: r.ratio,
      })),
    );
    expect(rows.filter((r) => r.kind === 'text').length, 'pocos textos medidos').toBeGreaterThan(
      12,
    );
    const failing = rows.filter((r) => r.ratio < r.required);
    expect(failing, `por debajo del umbral: ${JSON.stringify(failing)}`).toEqual([]);
  });
}

test('the check bites: sage-leaf on the data line breaks the contrast', async ({ page }) => {
  await openCustomize(page, 1280);
  const before = await measureContrast(page);
  expect(before.filter((r) => r.ratio < r.required)).toEqual([]);

  // Muerde: `text-sage-leaf` (#8c9c82, 2.77:1 sobre blanco) en la linea de datos.
  await page.evaluate(() => {
    const note = Array.from(document.querySelectorAll('[aria-live="polite"] p')).find((p) =>
      p.className.includes('text-secondary'),
    )!;
    note.classList.replace('text-secondary', 'text-sage-leaf');
  });
  const after = await measureContrast(page);
  const broken = after.filter((r) => r.ratio < r.required);
  expect(broken).toHaveLength(1);
  expect(broken[0].fg).toBe('#8c9c82');
  expect(broken[0].ratio).toBeLessThan(3);
});

test('the check bites: outline-variant on the card border breaks the 3:1', async ({ page }) => {
  await openCustomize(page, 1280);
  // 1.6:1: con `outline-variant`, la tarjeta sin marcar deja de ser un limite.
  await page.evaluate(() => {
    const span = document.querySelector<HTMLElement>('input[type="radio"]:not(:checked) + span')!;
    span.style.borderColor = 'var(--color-outline-variant)';
  });
  await settle(page);
  const broken = (await measureContrast(page)).filter((r) => r.ratio < r.required);
  expect(broken).toHaveLength(1);
  expect(broken[0].sample).toContain('opcion sin marcar');
  expect(broken[0].ratio).toBeLessThan(2);
});

test('focus ring: 2px solid, offset, and 3:1 against what it sits on, on every control', async ({
  page,
}) => {
  await openCustomize(page, 1280);
  await startAtTheTop(page);
  const rings: { control: string; style: string; width: number; offset: number; ratio: number }[] =
    [];

  const ringOf = (selector: string) =>
    page.evaluate((sel) => {
      const el = document.querySelector<HTMLElement>(sel)!;
      const s = getComputedStyle(el);
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
      const parse = (css: string): number[] => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = '#000';
        ctx.fillStyle = css;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2], d[3] / 255];
      };
      const lin = (c: number) => {
        const x = c / 255;
        return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
      };
      const lum = (c: number[]) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
      // El anillo se pinta FUERA del control (offset 2px), sobre el fondo del contenedor.
      let bg = [255, 255, 255];
      const layers: number[][] = [];
      for (let n: Element | null = el.parentElement; n; n = n.parentElement) {
        const c = parse(getComputedStyle(n).backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] === 1) break;
      }
      for (const c of layers.reverse()) bg = bg.map((u, i) => c[i] * c[3] + u * (1 - c[3]));
      const fg = parse(s.outlineColor);
      const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x);
      return {
        style: s.outlineStyle,
        width: parseFloat(s.outlineWidth),
        offset: parseFloat(s.outlineOffset),
        ratio: Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100,
      };
    }, selector);

  const stops = [
    ['categoria', 'input[type="radio"]:focus + span'],
    ['pieza', 'input[type="radio"]:focus + span'],
    ['fornitura', 'input[type="radio"]:focus + span'],
    ['color', 'input[type="radio"]:focus + span'],
    ['ver mas colores', 'app-customize button[aria-expanded]:focus'],
    ['nombre', '#customize-name:focus'],
    ['telefono', '#customize-phone:focus'],
    ['idea', '#customize-idea:focus'],
    ['boton', 'button[type="submit"]:focus'],
    ['privacidad', '[aria-live="polite"] a:focus'],
    ['tote bags', 'form a[href="/tote-bags"]:focus'],
  ];
  for (const [control, selector] of stops) {
    await page.keyboard.press('Tab');
    await settle(page);
    rings.push({ control, ...(await ringOf(selector)) });
  }

  printTable('Anillo de foco: control | estilo | ancho | offset | contraste', rings);
  for (const r of rings) {
    expect(r.style, r.control).toBe('solid');
    expect(r.width, r.control).toBeGreaterThanOrEqual(2);
    expect(r.offset, r.control).toBe(2);
    expect(r.ratio, r.control).toBeGreaterThanOrEqual(3);
  }
});

test('marked vs unmarked: border, fill and ring differ, and not by colour alone', async ({
  page,
}) => {
  await openCustomize(page, 1280);
  const { unchecked, checked } = await measureCardStates(page);
  const rows: StateRow[] = [
    { what: 'borde', unchecked: unchecked.border, checked: checked.border },
    { what: 'relleno', unchecked: unchecked.fill, checked: checked.fill },
    { what: 'sombra (anillo)', unchecked: unchecked.shadow, checked: checked.shadow },
  ];
  printTable('Tarjeta: propiedad | sin marcar | marcada', rows);

  expect(checked.border).not.toBe(unchecked.border);
  expect(checked.fill).not.toBe(unchecked.fill);
  // Segundo trazo, no solo tono: el anillo de 1px solo existe en la marcada.
  expect(
    unchecked.shadow === 'none' || !/rgb/.test(unchecked.shadow.split(' 0px 0px 0px 1px')[0]),
  ).toBeTruthy();
  expect(checked.shadow).toMatch(/0px 0px 0px 1px/);
  // El borde marcado (casi negro) frente al sin marcar (gris `outline`): ambos pasan 3:1 contra
  // el fondo, pero el salto entre ellos es el que hace legible el estado.
  const rowsContrast = await measureContrast(page);
  const fillVsWhite = await page.evaluate(() => {
    const c = (el: Element) => getComputedStyle(el).backgroundColor.match(/\d+/g)!.map(Number);
    const lin = (v: number) => {
      const x = v / 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    };
    const lum = (a: number[]) => 0.2126 * lin(a[0]) + 0.7152 * lin(a[1]) + 0.0722 * lin(a[2]);
    const fill = lum(c(document.querySelector('input[type="radio"]:checked + span')!));
    return Math.round((1.05 / (fill + 0.05)) * 100) / 100;
  });
  console.log(`  relleno marcado contra blanco: ${fillVsWhite}:1 (design.md: ~1.2, solo apoyo)`);
  expect(fillVsWhite).toBeLessThan(1.5); // el relleno solo no distingue: lo hacen el borde y el anillo
  const uncheckedBorder = rowsContrast.find((r) => r.sample.startsWith('opcion sin marcar'))!;
  expect(uncheckedBorder.ratio).toBeGreaterThanOrEqual(3);

  // Y el estado se mueve: elegir otra deja exactamente una marcada y la anterior vuelve a gris.
  await page.locator('input[type="radio"][value="accessories"]').check({ force: true });
  await settle(page);
  const after = await page.evaluate(() => ({
    checked: document.querySelectorAll('input[type="radio"]:checked').length,
    first: getComputedStyle(
      document.querySelector('input[type="radio"][value="jewellery"] + span')!,
    ).borderTopColor,
  }));
  expect(after.checked, 'una marcada por cada uno de los cuatro grupos').toBe(4);
  expect(after.first).toBe(unchecked.border);
});

// ---------------------------------------------------------------------------------------------
// Maquetacion
// ---------------------------------------------------------------------------------------------

async function measureLayout(page: Page) {
  return page.evaluate(() => {
    const root = document.querySelector('app-customize')!;
    const box = (el: Element) => el.getBoundingClientRect();
    const grid = root.querySelector('header + div')!;
    const aside = root.querySelector('aside')!;
    const form = root.querySelector('form')!;
    return {
      cols: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
      columnGap: parseFloat(getComputedStyle(grid).columnGap),
      asideW: box(aside).width,
      formW: box(form).width,
      asideTop: box(aside).top + window.scrollY,
      asideLeft: box(aside).left,
      formTop: box(form).top + window.scrollY,
      formLeft: box(form).left,
      photoRatio: box(aside.firstElementChild!).width / box(aside.firstElementChild!).height,
      h1Size: parseFloat(getComputedStyle(root.querySelector('h1')!).fontSize),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      targets: Array.from(
        root.querySelectorAll('input[type="radio"] + span, button, input:not([type="radio"])'),
      ).map((el) => Math.min(box(el).width, box(el).height)),
    };
  });
}

test('layout at 1280px: 5/7 columns from the same row, side column sticky below the header', async ({
  page,
}) => {
  await openCustomize(page, 1280);
  const m = await measureLayout(page);

  expect(m.cols).toBe(12);
  expect(m.columnGap).toBe(24);
  expect(m.asideW).toBeCloseTo(5 * ((1136 - 11 * 24) / 12) + 4 * 24, 0);
  expect(m.formW).toBeCloseTo(7 * ((1136 - 11 * 24) / 12) + 6 * 24, 0);
  expect(m.asideLeft).toBeLessThan(m.formLeft);
  expect(m.asideTop).toBeCloseTo(m.formTop, 0);
  expect(m.photoRatio).toBeCloseTo(4 / 3, 1);
  expect(m.overflow).toBe(0);

  // El resumen acompana mientras se eligen los colores.
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
  await expect(page.locator('[data-section="summary"]')).toBeInViewport({ ratio: 1 });
  expect((await page.locator('app-customize aside').boundingBox())!.y).toBeCloseTo(80, 0);
});

test('layout at 390px stacks, keeps 44px targets and does not overflow', async ({ page }) => {
  await openCustomize(page, 390);
  const m = await measureLayout(page);

  expect(m.cols, 'una sola columna').toBe(1);
  expect(m.formTop, 'el formulario queda en la primera pantalla').toBeLessThan(844);
  expect(m.formTop).toBeLessThan(m.asideTop);
  expect(m.photoRatio).toBeCloseTo(4 / 5, 1);
  expect(m.overflow, 'desbordamiento horizontal').toBeLessThanOrEqual(0);
  expect(m.h1Size).toBe(32);
  for (const side of m.targets) expect(side).toBeGreaterThanOrEqual(44);
});

// ---------------------------------------------------------------------------------------------
// Estados con texto que no esta al cargar
// ---------------------------------------------------------------------------------------------

test('contrast of the error message and of the panel after sending', async ({ page, context }) => {
  await context.route('https://wa.me/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<p>wa.me</p>' }),
  );
  await openCustomize(page, 1280);

  // Envio vacio: aparece el error junto al campo y el campo cambia de borde.
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('#customize-name')).toHaveAttribute('aria-invalid', 'true');
  await settle(page);
  const withError = await measureContrast(page);
  printTable(
    'Contraste con el error visible: muestra | fg | bg | pide | hay',
    withError
      .filter((r) => /name|phone/i.test(r.sample) || r.kind !== 'text')
      .map((r) => ({ s: r.sample, fg: r.fg, bg: r.bg, need: r.required, ratio: r.ratio })),
  );
  expect(
    withError.some((r) => r.sample.includes('Enter your name') || r.fg === '#ba1a1a'),
  ).toBeTruthy();
  expect(withError.filter((r) => r.ratio < r.required)).toEqual([]);

  // Envio valido: aparece el panel con el enlace de reserva.
  await page.locator('#customize-name').fill('Ana');
  const popup = context.waitForEvent('page');
  await page.locator('button[type="submit"]').click();
  await popup;
  await page.bringToFront();
  await expect(page.locator('[aria-live="polite"] a[href^="https://wa.me"]')).toBeVisible();
  await settle(page);
  const afterSend = await measureContrast(page);
  const link = afterSend.find((r) => r.sample.startsWith('a:'));
  expect(link, 'el enlace de reserva no se midio').toBeDefined();
  console.log(`  enlace de reserva: ${link!.fg} sobre ${link!.bg} = ${link!.ratio}:1`);
  expect(afterSend.filter((r) => r.ratio < r.required)).toEqual([]);
});

// ---------------------------------------------------------------------------------------------
// Flechas rapidas en el grupo `card`
// ---------------------------------------------------------------------------------------------

test('two arrow presses without a pause move two options, not one', async ({ page }) => {
  // `RadioGroup.onKeydown` partia de `value()`, una `input()` que solo se actualiza tras el
  // ciclo de deteccion del padre: dos flechas dentro del mismo cuadro salian las dos de la
  // misma opcion. Ahora el primitivo recuerda la seleccion pendiente.
  await openCustomize(page, 1280);
  await startAtTheTop(page);
  await page.keyboard.press('Tab');
  await expect(page.locator('input[type="radio"][value="jewellery"]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('input[type="radio"][value="earrings"]')).toBeFocused();

  // Sin `expect` entre las dos pulsaciones: es lo que hace una persona que mantiene la tecla.
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');

  await expect(page.locator('input[type="radio"][value="choker"]')).toBeChecked();
  await expect(page.locator('input[type="radio"][value="choker"]')).toBeFocused();
});
