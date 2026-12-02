import { expect, test, type Page } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/**
 * Tarea 5.5 del change `workshops-page`: contraste **calculado** (formula de la SC 1.4.3) sobre
 * los colores que el navegador computa, no estimado. Recorre todo texto con nodo propio de
 * `app-talleres`, mas el anillo de foco de los dos enlaces de la seccion oscura y los bordes
 * de los campos (SC 1.4.11, 3:1).
 */

type Row = { kind: string; sample: string; fg: string; bg: string; ratio: number; required: number };

async function measure(page: Page): Promise<Row[]> {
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
    type RGB = [number, number, number];
    const over = (top: RGBA, under: RGB): RGB => [
      top[0] * top[3] + under[0] * (1 - top[3]),
      top[1] * top[3] + under[1] * (1 - top[3]),
      top[2] * top[3] + under[2] * (1 - top[3]),
    ];
    const lin = (c: number) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    const lum = (c: RGB) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
    const ratio = (a: RGB, b: RGB) => {
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    const hex = (c: RGB) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

    const background = (el: Element): RGB => {
      const layers: RGBA[] = [];
      for (let n: Element | null = el; n; n = n.parentElement) {
        const c = parse(getComputedStyle(n).backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] === 1) break;
      }
      let base: RGB = [255, 255, 255];
      for (const l of layers.reverse()) base = over(l, base);
      return base;
    };

    const rows: Row[] = [];
    const root = document.querySelector('app-talleres')!;
    for (const el of Array.from(root.querySelectorAll('*'))) {
      if (el.closest('[aria-hidden="true"]') || el.closest('.sr-only')) continue;
      const own = Array.from(el.childNodes)
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent!.trim())
        .join(' ')
        .trim();
      if (!/[\p{L}\d]/u.test(own) || el.tagName === 'OPTION') continue;
      const cs = getComputedStyle(el);
      const bg = background(el);
      const fg = over(parse(cs.color), bg);
      const size = parseFloat(cs.fontSize);
      const weight = Number(cs.fontWeight);
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      rows.push({ kind: 'text', sample: own.slice(0, 30), fg: hex(fg), bg: hex(bg), ratio: ratio(fg, bg), required: large ? 3 : 4.5 });
    }

    // Borde de cada campo contra el fondo de la tarjeta (SC 1.4.11).
    for (const el of Array.from(root.querySelectorAll('#reserva input, #reserva select, #reserva textarea'))) {
      const cs = getComputedStyle(el);
      const bg = background(el.parentElement!);
      const fg = over(parse(cs.borderTopColor), bg);
      rows.push({ kind: 'field-border', sample: el.id, fg: hex(fg), bg: hex(bg), ratio: ratio(fg, bg), required: 3 });
    }

    // Anillo de foco de los enlaces de la seccion oscura contra el fondo oscuro.
    for (const a of Array.from(root.querySelectorAll<HTMLElement>('#reserva ul a'))) {
      a.focus();
      const cs = getComputedStyle(a);
      const bg = background(a);
      const ring = over(parse(cs.outlineColor), bg);
      rows.push({ kind: 'focus-ring', sample: (a.textContent ?? '').trim().slice(0, 20), fg: hex(ring), bg: hex(bg), ratio: ratio(ring, bg), required: 3 });
      a.blur();
    }
    return rows;
  });
}

for (const width of [1280, 390]) {
  test(`every text, field border and dark-section focus ring passes at ${width}px`, async ({ page }) => {
    await stubVercelInsights(page);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/talleres', { waitUntil: 'networkidle' });
    const rows = await measure(page);
    const failing = rows.filter((r) => r.ratio < r.required);
    console.log(
      `Contraste a ${width}px (${rows.length} medidas):\n` +
        rows
          .map((r) => `${r.ratio.toFixed(2).padStart(6)}:1 (>=${r.required}) ${r.ratio < r.required ? 'FALLA' : 'ok   '} ${r.kind.padEnd(12)} ${r.fg}/${r.bg} «${r.sample}»`)
          .join('\n'),
    );
    expect(rows.filter((r) => r.kind === 'text').length, 'no se midio ningun texto').toBeGreaterThan(40);
    expect(rows.filter((r) => r.kind === 'focus-ring').length).toBe(2);
    expect(failing.map((r) => `${r.ratio.toFixed(2)}:1 «${r.sample}» ${r.fg}/${r.bg}`)).toEqual([]);
  });
}
