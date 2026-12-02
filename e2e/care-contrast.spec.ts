import { expect, test, type Page } from '@playwright/test';

/**
 * Tarea 5.2 del change `care-times-update`: contraste **calculado** de todos los textos de
 * `/cuidados` con la formula de la SC 1.4.3, sobre los colores que el navegador computa de
 * verdad y sin dependencias (el patron de `contrast.spec.ts`, que solo recorre la portada).
 *
 * Como se compone el fondo de cada texto: se sube por los ancestros acumulando
 * `background-color` hasta el primero opaco y se compone de abajo arriba con alfa. Es lo que
 * importa aqui: la etiqueta de cabecera es `bg-secondary-container/70` y las tarjetas oscuras
 * `bg-on-primary/10` **sobre** `deep-moss`; medir el color del elemento solo daria otra cosa.
 *
 * Si ningun ancestro es opaco, el lienzo es el de la pagina, que puede ser blanco o marfil
 * segun la hoja de estilos: se mide contra los dos y se informa el peor. (Hoy el `body` pinta
 * blanco, asi que la subida termina en el.)
 *
 * Umbrales: 4,5:1 texto normal, 3:1 texto grande (>=24px, o >=18,66px en negrita) y 3:1 para
 * iconos con significado (SC 1.4.11). Los peores pares esperados (`design.md`):
 * `on-secondary-container` sobre la etiqueta de cabecera (4,99) y `forest-mist/90` sobre la
 * tarjeta oscura (5,72).
 */

interface Row {
  kind: 'text' | 'graphic';
  sample: string;
  cls: string;
  fg: string;
  bg: string;
  sizePx: number;
  weight: number;
  required: number;
  ratio: number;
}

async function measure(page: Page): Promise<Row[]> {
  return page.evaluate(() => {
    type RGBA = [number, number, number, number];
    type RGB = [number, number, number];
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    // Cualquier sintaxis de color de CSS (oklab, color-mix, rgb...) pasa por el lienzo.
    const parse = (css: string): RGBA => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = '#000';
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a / 255];
    };
    const over = (top: RGBA, under: RGB): RGB => [
      top[0] * top[3] + under[0] * (1 - top[3]),
      top[1] * top[3] + under[1] * (1 - top[3]),
      top[2] * top[3] + under[2] * (1 - top[3]),
    ];
    const lin = (c: number): number => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    const lum = (c: RGB): number => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
    const ratio = (a: RGB, b: RGB): number => {
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    const hex = (c: RGB): string =>
      '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

    const root = document.querySelector('app-health-care')!;
    const ivory = parse(
      getComputedStyle(document.documentElement).getPropertyValue('--color-surface'),
    );
    const canvases: RGB[] = [
      [ivory[0], ivory[1], ivory[2]],
      [255, 255, 255],
    ];

    /** Capas de fondo de `el` hacia arriba hasta el primer ancestro opaco. */
    const layers = (el: Element): RGBA[] => {
      const out: RGBA[] = [];
      for (let node: Element | null = el; node; node = node.parentElement) {
        const c = parse(getComputedStyle(node).backgroundColor);
        if (c[3] > 0) {
          out.push(c);
          if (c[3] >= 1) break;
        }
      }
      return out;
    };
    const compose = (ls: RGBA[], base: RGB): RGB =>
      ls.reduceRight((under, l) => over(l, under), base);

    const rows: Row[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const seen = new Set<Element>();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement!;
      if (!n.textContent!.trim() || seen.has(el)) continue;
      seen.add(el);
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const rect = range.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue; // `sr-only`: no se ve
      const ls = layers(el);
      const fgRaw = parse(style.color);
      const opacity = Number(style.opacity);
      let worst = Infinity;
      let worstFg: RGB = [0, 0, 0];
      let worstBg: RGB = [0, 0, 0];
      for (const base of canvases) {
        const bg = compose(ls, base);
        const fg = over([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * opacity], bg);
        const r = ratio(fg, bg);
        if (r < worst) [worst, worstFg, worstBg] = [r, fg, bg];
      }
      const sizePx = parseFloat(style.fontSize);
      const weight = Number(style.fontWeight);
      const large = sizePx >= 24 || (sizePx >= 18.66 && weight >= 700);
      rows.push({
        kind: 'text',
        sample: n.textContent!.trim().replace(/\s+/g, ' ').slice(0, 34),
        cls: el.getAttribute('class') ?? '',
        fg: hex(worstFg),
        bg: hex(worstBg),
        sizePx,
        weight,
        required: large ? 3 : 4.5,
        ratio: worst,
      });
    }

    // Iconos: `currentColor` sobre el fondo compuesto de su contenedor (SC 1.4.11, 3:1).
    for (const svg of root.querySelectorAll('svg')) {
      const ls = layers(svg.parentElement!);
      let worst = Infinity;
      let worstFg: RGB = [0, 0, 0];
      let worstBg: RGB = [0, 0, 0];
      for (const base of canvases) {
        const bg = compose(ls, base);
        const fg = over(parse(getComputedStyle(svg).color), bg);
        const r = ratio(fg, bg);
        if (r < worst) [worst, worstFg, worstBg] = [r, fg, bg];
      }
      rows.push({
        kind: 'graphic',
        sample: 'icono svg',
        cls: svg.parentElement?.getAttribute('class') ?? '',
        fg: hex(worstFg),
        bg: hex(worstBg),
        sizePx: 0,
        weight: 0,
        required: 3,
        ratio: worst,
      });
    }
    return rows;
  });
}

const fmt = (r: Row) =>
  `${r.ratio.toFixed(2).padStart(6)}:1 (>=${r.required}) ${r.ratio < r.required ? 'FALLA' : 'ok   '} ` +
  `${r.kind.padEnd(7)} ${r.fg}/${r.bg} ${String(r.sizePx || '').padStart(4)}px w${r.weight || '-'} «${r.sample}»`;

for (const lang of ['es', 'en'] as const) {
  test.describe(`/cuidados contrast, SC 1.4.3 formula (${lang})`, () => {
    test.use({ locale: lang === 'es' ? 'es-ES' : 'en-US' });

    for (const width of [1280, 390]) {
      test(`every text and icon passes at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/cuidados', { waitUntil: 'networkidle' });
        expect(await page.evaluate(() => document.documentElement.lang)).toBe(lang);

        const rows = await measure(page);
        const failing = rows.filter((r) => r.ratio < r.required);
        console.log(
          `Contraste de /cuidados (${lang}) a ${width}px: ${rows.length} medidas, ${failing.length} bajo umbral\n` +
            [...rows]
              .sort((a, b) => a.ratio - b.ratio)
              .slice(0, 8)
              .map(fmt)
              .join('\n'),
        );

        // Un recorrido que no ve textos pasaria en verde sin medir nada: 3 lineas x (cabecera,
        // 4 consejos con titulo y texto, ...) dan mas de 60 textos y 18 iconos.
        const texts = rows.filter((r) => r.kind === 'text');
        const icons = rows.filter((r) => r.kind === 'graphic');
        expect(texts.length, 'no se midieron textos suficientes').toBeGreaterThan(60);
        expect(icons.length, 'no se midieron los 18 iconos de la pagina').toBe(18);
        expect(
          failing.map((r) => `${r.ratio.toFixed(2)}:1 «${r.sample}» ${r.fg} sobre ${r.bg}`),
          'pares por debajo del umbral',
        ).toEqual([]);

        // Los dos peores pares que anuncia `design.md`: si cambian, hay que releer ese texto.
        const pill = texts.find((r) => r.cls.includes('bg-secondary-container/70'));
        expect(pill, 'etiqueta de cabecera no encontrada').toBeDefined();
        expect(pill!.ratio).toBeGreaterThan(4.9);
        expect(pill!.ratio).toBeLessThan(5.1);
        const dark = texts.find((r) => r.cls.includes('text-forest-mist/90'));
        expect(dark, 'texto de la tarjeta oscura no encontrado').toBeDefined();
        expect(dark!.ratio).toBeGreaterThan(5.6);
        expect(dark!.ratio).toBeLessThan(5.85);
        expect(
          Math.min(...texts.map((r) => r.ratio)),
          'el peor texto de la pagina',
        ).toBeGreaterThan(4.9);
      });
    }
  });
}

test.describe('/cuidados contrast: la medicion muerde', () => {
  test.use({ locale: 'es-ES' });

  test('text-sage-leaf sobre un fondo claro falla (2,92:1 sobre el blanco del body)', async ({
    page,
  }) => {
    await page.goto('/cuidados', { waitUntil: 'networkidle' });
    expect((await measure(page)).filter((r) => r.ratio < r.required)).toEqual([]);

    await page.addStyleTag({
      content: 'app-health-care h1 { color: var(--color-sage-leaf) !important; }',
    });
    const failing = (await measure(page)).filter((r) => r.ratio < r.required);
    expect(failing.length).toBe(1);
    // 2,77:1 sobre el marfil `surface` (CLAUDE.md) y 2,92:1 sobre el blanco que pinta el body.
    expect(failing[0].ratio).toBeGreaterThan(2.75);
    expect(failing[0].ratio).toBeLessThan(3);
  });

  test('un texto translucido sobre la tarjeta oscura se compone con los fondos de sus ancestros', async ({
    page,
  }) => {
    await page.goto('/cuidados', { waitUntil: 'networkidle' });
    // Un 40% de blanco sobre la tarjeta (bg-on-primary/10 sobre deep-moss): contra el color
    // de la tarjeta sola o contra el de la pagina daria otro numero, y este es el que cuenta.
    await page.addStyleTag({
      content:
        'app-shipping-section p.text-forest-mist\\/90 { color: rgb(255 255 255 / 0.4) !important; }',
    });
    const failing = (await measure(page)).filter((r) => r.ratio < r.required);
    expect(failing.length).toBeGreaterThan(0);
    expect(failing.every((r) => r.bg !== '#ffffff' && r.bg !== '#f8faf0')).toBe(true);
  });
});
