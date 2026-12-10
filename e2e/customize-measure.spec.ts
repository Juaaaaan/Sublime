import { expect, test, type Page } from '@playwright/test';

/**
 * Tarea 5.2 del change `customize-piece`: `/personaliza` **medida** en el navegador contra
 * `design.md`. Tres cosas que Karma no puede ver con un navegador de verdad y un servidor real:
 *
 * - el orden de foco con Tab (grupo, descripcion, boton y, tras enviar, el enlace del panel);
 * - el contraste **calculado** (SC 1.4.3 para el texto, SC 1.4.11 para el borde de los controles
 *   y el anillo de foco) sobre los colores que el navegador computa, no sobre los que dice el
 *   CSS: el fondo de cada texto se compone subiendo por los ancestros hasta uno opaco;
 * - la maquetacion a 1280px y 390px: rejilla, altos, y los huecos 24/48/16/8 del frame.
 *
 * Una fila con `deviation` es una diferencia **conocida y aceptada** respecto a `design.md`:
 * `want` es lo que pide el documento y `got` lo que hay; la fila afirma `got`, de modo que si
 * alguien la arregla el caso avisa de que la nota ya no hace falta (mismo criterio que
 * `layout.spec.ts`).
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

    // 3. Limite de los controles (SC 1.4.11): contra el fondo del que se separan.
    const card = root.querySelector('input[type="radio"]:not(:checked) + span')!;
    const cs = getComputedStyle(card);
    const outside = backdrop(card.parentElement);
    push(
      'control-border',
      'tarjeta sin marcar: borde',
      flat(cs.borderTopColor, outside),
      outside,
      0,
      0,
      3,
    );
    push(
      'control-border',
      'area de texto: borde',
      flat(as.borderTopColor, backdrop(area.parentElement)),
      backdrop(area.parentElement),
      0,
      0,
      3,
    );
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
// Orden de foco
// ---------------------------------------------------------------------------------------------

test('focus order: category group, description, button, then the fallback link after sending', async ({
  page,
  context,
}) => {
  await context.route('https://wa.me/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<p>wa.me</p>' }),
  );
  await openCustomize(page, 1280);
  await startAtTheTop(page);

  // El grupo es UN solo punto de tabulacion (roving, como un grupo de radios nativo).
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('input:radio:jewellery');
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('textarea:customize-description');
  await page.locator('#customize-description').fill('Un colgante');
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('button:submit');

  const popupOpened = context.waitForEvent('page');
  await page.keyboard.press('Enter');
  await popupOpened;
  await page.bringToFront();
  // Tras enviar el foco sigue en el boton, y el siguiente Tab es el enlace de reserva.
  await expect(page.locator('button[type="submit"]')).toBeFocused();
  // Primero el enlace a la politica de privacidad, que va tras la frase de datos.
  await page.keyboard.press('Tab');
  await expect(
    page.locator('[aria-live="polite"] a[href="/politica-de-privacidad"]'),
  ).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('[aria-live="polite"] a[href^="https://wa.me"]')).toBeFocused();

  // El anillo de foco del enlace es visible (contorno de 2px, no solo color).
  const ring = await page.locator('[aria-live="polite"] a[href^="https://wa.me"]').evaluate((a) => {
    const s = getComputedStyle(a);
    return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
  });
  expect(ring.style).not.toBe('none');
  expect(ring.width).toBeGreaterThanOrEqual(2);
});

test('the three category radios and the description are reachable in visual order', async ({
  page,
}) => {
  await openCustomize(page, 1280);
  const order = await page.evaluate(() => {
    const tabbable = Array.from(
      document.querySelectorAll<HTMLElement>(
        'app-customize input, app-customize textarea, app-customize button, app-customize a[href]',
      ),
    ).filter((e) => !(e as HTMLInputElement).disabled);
    return tabbable.map((e) => ({
      id: e.getAttribute('value') ?? e.id ?? e.tagName,
      top: Math.round(e.getBoundingClientRect().top + window.scrollY),
      left: Math.round(e.getBoundingClientRect().left),
    }));
  });
  // El orden del DOM (el de Tab) no se contradice con el visual: los radios de la fila, de
  // izquierda a derecha, y luego descripcion y boton, hacia abajo.
  const radios = order.filter((o) => ['jewellery', 'accessories', 'totes'].includes(o.id));
  expect(radios.map((r) => r.id)).toEqual(['jewellery', 'accessories', 'totes']);
  expect(radios[0].left).toBeLessThan(radios[1].left);
  expect(radios[1].left).toBeLessThan(radios[2].left);
});

// ---------------------------------------------------------------------------------------------
// Contraste
// ---------------------------------------------------------------------------------------------

for (const width of [1280, 390]) {
  test(`contrast at ${width}px: every text >= 4.5:1 (3:1 large) and control borders >= 3:1`, async ({
    page,
  }) => {
    await openCustomize(page, width);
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
  // 1.6:1 (design.md): el borde del frame original. Con el, la tarjeta sin marcar no es un limite.
  await page.evaluate(() => {
    const span = document.querySelector<HTMLElement>('input[type="radio"]:not(:checked) + span')!;
    span.style.borderColor = 'var(--color-outline-variant)';
  });
  await settle(page);
  const broken = (await measureContrast(page)).filter((r) => r.ratio < r.required);
  expect(broken.map((r) => r.sample)).toEqual(['tarjeta sin marcar: borde']);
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

  await page.keyboard.press('Tab');
  await settle(page);
  rings.push({
    control: 'tarjeta de categoria (span del radio enfocado)',
    ...(await ringOf('input[type="radio"]:focus + span')),
  });
  await page.keyboard.press('Tab');
  await settle(page);
  rings.push({ control: 'area de texto', ...(await ringOf('textarea:focus')) });
  await page.keyboard.press('Tab');
  await settle(page);
  rings.push({ control: 'boton', ...(await ringOf('button[type="submit"]:focus')) });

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
  const uncheckedBorder = rowsContrast.find((r) => r.sample === 'tarjeta sin marcar: borde')!;
  expect(uncheckedBorder.ratio).toBeGreaterThanOrEqual(3);

  // Y el estado se mueve: elegir otra deja exactamente una marcada y la anterior vuelve a gris.
  await page.locator('input[type="radio"][value="totes"]').check({ force: true });
  await settle(page);
  const after = await page.evaluate(() => ({
    checked: document.querySelectorAll('input[type="radio"]:checked').length,
    first: getComputedStyle(
      document.querySelector('input[type="radio"][value="jewellery"] + span')!,
    ).borderTopColor,
  }));
  expect(after.checked).toBe(1);
  expect(after.first).toBe(unchecked.border);
});

// ---------------------------------------------------------------------------------------------
// Maquetacion
// ---------------------------------------------------------------------------------------------

interface Measure {
  what: string;
  want: number | string;
  got: number | string;
  /** Diferencia conocida: lo que hay de verdad (`accepted`) y por que no es `want`. */
  deviation?: { accepted: number; why: string };
}

async function measureLayout(page: Page, width: number) {
  return page.evaluate((w) => {
    const q = (s: string) => document.querySelector<HTMLElement>(s)!;
    const box = (el: Element) => el.getBoundingClientRect();
    const px = (v: string) => parseFloat(v);
    const root = q('app-customize');
    const header = root.querySelector('header')!;
    const h1 = root.querySelector('h1')!;
    const grid = root.querySelector('header + div')!;
    const aside = root.querySelector('aside')!;
    const form = root.querySelector('form')!;
    const photo = aside.firstElementChild as HTMLElement;
    const craft = aside.querySelector('section')!;
    const radioGroup = root.querySelector('[role="radiogroup"]')!;
    const cards = Array.from(radioGroup.querySelectorAll('input + span'));
    const groupLabel = radioGroup.previousElementSibling!;
    const area = root.querySelector('textarea')!;
    const submit = root.querySelector('button[type="submit"]')!;
    const callout = root.querySelector('app-callout')!;
    const bottom = submit.closest('div.border-t')!;
    const live = root.querySelector('[aria-live="polite"]')!;
    const gs = getComputedStyle(grid);
    const fs = getComputedStyle(form);
    const gap = (a: Element, b: Element) => Math.round((box(b).top - box(a).bottom) * 100) / 100;
    const r2 = (n: number) => Math.round(n * 100) / 100;
    const sections = Array.from(form.children) as HTMLElement[];
    return {
      cols: gs.gridTemplateColumns.split(' ').length,
      columnGap: px(gs.columnGap),
      contentWidth: r2(box(grid).width),
      asideW: r2(box(aside).width),
      formTop: r2(box(form).top + window.scrollY),
      formLeft: r2(box(form).left),
      asideTop: r2(box(aside).top + window.scrollY),
      asideLeft: r2(box(aside).left),
      formColW: r2(box(form.parentElement!).width),
      asideH: r2(box(aside).height),
      formH: r2(box(form).height),
      photoRatio: r2(box(photo).width / box(photo).height),
      h1Size: px(getComputedStyle(h1).fontSize),
      h1Top: r2(box(h1).top - box(root.firstElementChild!).top),
      topPad: px(getComputedStyle(root.firstElementChild!).paddingTop),
      headerToGrid: gap(header, grid),
      photoToCraft: gap(photo, craft),
      cardW: cards.map((c) => r2(box(c).width)),
      cardH: cards.map((c) => r2(box(c).height)),
      cardGap: r2(box(cards[1]).left - box(cards[0]).right),
      labelToCards: gap(groupLabel, cards[0].closest('[role="radiogroup"]')!),
      formPadX: px(fs.paddingLeft),
      formPadY: px(fs.paddingTop),
      formGap: px(fs.rowGap),
      radioToArea: gap(radioGroup.parentElement!, area.closest('app-text-area')!),
      areaToBottom: gap(area.closest('app-text-area')!, bottom),
      bottomPadTop: px(getComputedStyle(bottom).paddingTop),
      bottomBorderTop: px(getComputedStyle(bottom).borderTopWidth),
      calloutToButton: gap(callout, submit),
      buttonH: r2(box(submit).height),
      buttonW: r2(box(submit).width),
      formInnerW: r2(box(form).width - px(fs.paddingLeft) - px(fs.paddingRight) - 2),
      buttonToNote: gap(submit, live.firstElementChild!),
      bottomToFormEnd: r2(box(form).bottom - px(fs.paddingBottom) - 1 - box(bottom).bottom),
      areaRows: (area as HTMLTextAreaElement).rows,
      areaH: r2(box(area).height),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      sections: sections.length,
      viewport: w,
    };
  }, width);
}

test('layout at 1280px matches design.md, deviations listed', async ({ page }) => {
  await openCustomize(page, 1280);
  const m = await measureLayout(page, 1280);
  const rows: Measure[] = [
    { what: 'rejilla: pistas', want: 12, got: m.cols },
    { what: 'rejilla: gap (gutter)', want: 24, got: m.columnGap },
    { what: 'contenedor: ancho de la rejilla (1200 - 2x32)', want: 1136, got: m.contentWidth },
    {
      what: 'columna izquierda: 5 de 12',
      want: 5 * ((1136 - 11 * 24) / 12) + 4 * 24,
      got: m.asideW,
    },
    {
      what: 'columna derecha: 7 de 12',
      want: 7 * ((1136 - 11 * 24) / 12) + 6 * 24,
      got: m.formColW,
    },
    { what: 'foto: proporcion 4/5', want: 0.8, got: m.photoRatio },
    { what: 'h1: tamano', want: 48, got: m.h1Size },
    { what: 'main: padding superior (pt-lg)', want: 48, got: m.topPad },
    { what: 'hueco cabecera / rejilla (mb-lg)', want: 48, got: m.headerToGrid },
    { what: 'hueco foto / tarjeta (gap-md)', want: 24, got: m.photoToCraft },
    { what: 'hueco entre tarjetas de categoria (gap-sm)', want: 16, got: m.cardGap },
    {
      what: 'hueco etiqueta / tarjetas (frame 24)',
      want: 24,
      got: m.labelToCards,
      deviation: { accepted: 16, why: 'gap-xs + mb-xs del primitivo (design.md D-3 lo anota)' },
    },
    {
      what: 'tarjeta de categoria: alto (design.md ~104)',
      want: 104,
      got: m.cardH[0],
      deviation: {
        accepted: 107.59,
        why: 'borde 2px + linea de text-body-md de 25,6px (no 24): 48 + 24 + 8 + 25,59 + 2. No es el svg: su caja ya mide 24px',
      },
    },
    { what: 'formulario: relleno lateral (md:p-lg)', want: 48, got: m.formPadX },
    { what: 'formulario: relleno superior', want: 48, got: m.formPadY },
    { what: 'formulario: hueco entre bloques (gap-lg)', want: 48, got: m.formGap },
    { what: 'bloque inferior: padding superior (pt-md)', want: 24, got: m.bottomPadTop },
    { what: 'hueco aviso / boton (gap-md)', want: 24, got: m.calloutToButton },
    { what: 'boton: alto (calculo design.md)', want: 64, got: m.buttonH },
    { what: 'boton: ocupa todo el ancho interior', want: m.formInnerW, got: m.buttonW },
    { what: 'area de texto: filas', want: 6, got: m.areaRows },
    { what: 'sin desbordamiento horizontal', want: 0, got: m.overflow },
  ];
  const stretch = m.asideH - m.formH;
  printTable(
    'Maquetacion a 1280px: medida | pide | hay',
    rows.map((r) => ({
      w: r.what,
      want: r.want,
      got: r.got,
      dev: r.deviation ? `DESVIACION (hay ${r.deviation.accepted}): ${r.deviation.why}` : '',
    })),
  );
  console.log(
    `  alto aside ${m.asideH} / alto formulario ${m.formH} (la rejilla estira: diferencia ${stretch})`,
  );
  console.log(
    `  hueco boton / linea de datos: ${m.buttonToNote}; resto bajo el bloque inferior: ${m.bottomToFormEnd}; alto del area: ${m.areaH}`,
  );

  for (const r of rows) {
    const expected = r.deviation ? r.deviation.accepted : Number(r.want);
    expect(r.got, r.what).toBeCloseTo(expected, 0);
  }
  // Orden visual de escritorio intacto: el aside a la izquierda, el formulario a la derecha,
  // los dos en la misma fila aunque el DOM lleve primero el formulario.
  expect(m.asideLeft).toBeLessThan(m.formLeft);
  expect(m.asideTop).toBeCloseTo(m.formTop, 0);
  // Las dos columnas se estiran a la misma altura (sin `items-start`): la tarjeta del formulario
  // llena la fila entera, como el frame.
  expect(Math.abs(m.formH - m.asideH)).toBeLessThan(1);
});

test('layout at 390px stacks, keeps 44px targets and does not overflow', async ({ page }) => {
  await openCustomize(page, 390);
  const m = await measureLayout(page, 390);
  printTable(
    'Maquetacion a 390px: medida | valor',
    Object.entries(m).map(([k, v]) => ({ k, v: JSON.stringify(v) })),
  );

  expect(m.cols, 'una sola columna').toBe(1);
  // El formulario va antes que la foto y la tarjeta de proceso (orden del DOM, no `order-*`).
  console.log(
    `  y del formulario a 390px: ${m.formTop} (viewport 844); y del aside: ${m.asideTop}`,
  );
  expect(m.formTop, 'el formulario queda en la primera pantalla').toBeLessThan(844);
  expect(m.formTop).toBeLessThan(m.asideTop);
  expect(m.overflow, 'desbordamiento horizontal').toBeLessThanOrEqual(0);
  expect(m.h1Size, 'text-h2 (32px), la bajada movil de design.md D-5').toBe(32);
  expect(m.formPadX, 'relleno movil (p-md)').toBe(24);
  expect(m.formGap).toBe(48);
  expect(m.calloutToButton).toBe(24);
  expect(m.photoToCraft).toBe(24);
  expect(m.headerToGrid).toBe(48);
  expect(m.topPad).toBe(48);
  for (const w of m.cardW) expect(w).toBeGreaterThanOrEqual(44);
  for (const h of m.cardH) expect(h).toBeGreaterThanOrEqual(44);
  expect(m.buttonH).toBeGreaterThanOrEqual(44);
  // Una columna: las tarjetas de categoria van apiladas con 16px entre ellas.
  expect(m.cardGap).toBeLessThan(0); // misma columna: el hueco horizontal no existe (negativo)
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
  await expect(page.locator('#customize-description')).toHaveAttribute('aria-invalid', 'true');
  await settle(page);
  const withError = await measureContrast(page);
  printTable(
    'Contraste con el error visible: muestra | fg | bg | pide | hay',
    withError
      .filter(
        (r) => /error|required|obligat|describe|needed|tell/i.test(r.sample) || r.kind !== 'text',
      )
      .map((r) => ({ s: r.sample, fg: r.fg, bg: r.bg, need: r.required, ratio: r.ratio })),
  );
  expect(withError.some((r) => r.sample.includes('Describe') || r.fg === '#ba1a1a')).toBeTruthy();
  expect(withError.filter((r) => r.ratio < r.required)).toEqual([]);

  // Envio valido: aparece el panel con el enlace de reserva.
  await page.locator('#customize-description').fill('Un colgante');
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

  // Sin `expect` entre las dos pulsaciones: es lo que hace una persona que mantiene la tecla.
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');

  await expect(page.locator('input[type="radio"][value="totes"]')).toBeChecked();
  await expect(page.locator('input[type="radio"][value="totes"]')).toBeFocused();
});
