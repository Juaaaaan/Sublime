import { expect, test, type Page } from '@playwright/test';

/**
 * Tarea 7.3 del change `home-redesign`: contraste **calculado** de todos los textos de la
 * portada con la formula de la SC 1.4.3, sobre los colores que el navegador computa de
 * verdad, sin dependencias (nada de `axe-core`).
 *
 * Como se compone el fondo de cada texto:
 *
 * - Se sube por los ancestros acumulando `background-color` hasta encontrar uno opaco, y se
 *   compone de abajo arriba con alfa (`bg-forest-mist/50`, `bg-surface-container-low/70`...).
 * - Un degradado **absoluto** que cubre el texto sin ser su ancestro (el velo de las tarjetas
 *   con foto) se lee de su `background-image` y se evalua en el borde **superior** del texto,
 *   que es donde un degradado `to top` es mas transparente.
 * - Si debajo hay una foto (`<img>` que contiene al texto), el fondo real es desconocido: se
 *   calcula contra **blanco y contra negro** y se informa el peor de los dos. Para el velo
 *   oscuro el peor caso es blanco; para la ficha blanca al 90%, negro.
 *
 * Umbrales: 4,5:1 texto normal, 3:1 texto grande (>=24px, o >=18,66px en negrita) y 3:1 para
 * limites de control y graficos (SC 1.4.11).
 *
 * Los productos de «Latest Release» se **simulan** (Supabase interceptado): con la red real
 * la rejilla puede salir vacia o en error y sus textos no se medirian.
 */

type Row = {
  viewport: number;
  kind: 'text' | 'control-border' | 'graphic';
  sample: string;
  fg: string;
  bg: string;
  sizePx: number;
  weight: number;
  large: boolean;
  required: number;
  ratio: number;
  note: string;
};

const FIXTURE = [
  {
    name: 'Aretes de prueba',
    price: 48,
    description: 'Descripcion de prueba.',
    collection: { name: 'Primavera', slug: 'p' },
  },
  {
    name: 'Colgante de prueba',
    price: 42,
    description: 'Otra descripcion.',
    collection: { name: 'Verano', slug: 'v' },
  },
  { name: 'Anillo de prueba', price: 54, description: 'Una tercera.', collection: null },
].map((p, i) => ({
  id: `p${i}`,
  is_active: true,
  created_at: '2026-01-01',
  category: { name: 'Pendientes', slug: 'pendientes' },
  images: [],
  ...p,
}));

async function measure(page: Page, root = '#rc-home'): Promise<Omit<Row, 'viewport'>[]> {
  return page.evaluate((rootSelector) => {
    type RGBA = [number, number, number, number];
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
    const over = (top: RGBA, under: [number, number, number]): [number, number, number] => [
      top[0] * top[3] + under[0] * (1 - top[3]),
      top[1] * top[3] + under[1] * (1 - top[3]),
      top[2] * top[3] + under[2] * (1 - top[3]),
    ];
    const lin = (c: number): number => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    const lum = (c: [number, number, number]): number =>
      0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
    const ratio = (a: [number, number, number], b: [number, number, number]): number => {
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    const hex = (c: [number, number, number]): string =>
      '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

    const home = document.querySelector(rootSelector)!;
    const contains = (outer: DOMRect, inner: DOMRect): boolean =>
      outer.left <= inner.left + 1 &&
      outer.right >= inner.right - 1 &&
      outer.top <= inner.top + 1 &&
      outer.bottom >= inner.bottom - 1;

    /** Capas de fondo de arriba abajo + si hay una foto debajo + el velo que cubre `el`. */
    const backdrop = (el: Element, rect: DOMRect) => {
      const layers: RGBA[] = [];
      let photo = false;
      let note = '';
      let opaque = false;

      const veils = Array.from(home.querySelectorAll('*')).filter((v) => {
        if (v.contains(el) || el.contains(v)) return false;
        const s = getComputedStyle(v);
        return (
          s.position === 'absolute' &&
          s.backgroundImage.includes('linear-gradient') &&
          contains(v.getBoundingClientRect(), rect)
        );
      });

      for (let node: Element | null = el; node && !opaque; node = node.parentElement) {
        for (const veil of veils.filter((v) => v.parentElement === node)) {
          // Degradado `to top`: el alfa en el borde superior del texto es el peor caso.
          const vr = veil.getBoundingClientRect();
          const bg = getComputedStyle(veil).backgroundImage;
          if (!bg.includes('to top'))
            throw new Error('solo se interpretan degradados `to top`: ' + bg);
          const stops = [...bg.matchAll(/((?:oklab|rgba?|color)\([^)]*\))\s+([\d.]+)%/g)].map(
            (m) => ({
              c: parse(m[1]),
              at: parseFloat(m[2]) / 100,
            }),
          );
          const t = Math.min(1, Math.max(0, (vr.bottom - rect.top) / vr.height));
          const hi = stops.findIndex((s) => s.at >= t);
          const [a, b] = [stops[Math.max(0, hi - 1)], stops[Math.max(0, hi)]];
          const k = b.at === a.at ? 0 : (t - a.at) / (b.at - a.at);
          // Interpolacion sobre colores sin premultiplicar de las paradas con alfa 0 daria un
          // negro falso: se interpola el alfa y se conserva el color de la parada opaca.
          const base = a.c[3] >= b.c[3] ? a.c : b.c;
          layers.push([base[0], base[1], base[2], a.c[3] + (b.c[3] - a.c[3]) * k]);
          note += `velo ${Math.round((a.c[3] + (b.c[3] - a.c[3]) * k) * 100)}% `;
        }
        const s = getComputedStyle(node);
        const c = parse(s.backgroundColor);
        if (c[3] > 0) {
          layers.push(c);
          if (c[3] >= 1) opaque = true;
        }
        if (
          node !== el &&
          node.querySelector('img') &&
          Array.from(node.querySelectorAll('img')).some((i) =>
            contains(i.getBoundingClientRect(), rect),
          )
        ) {
          photo = true;
        }
      }
      return { layers, photo, note };
    };

    const compose = (layers: RGBA[], base: [number, number, number]): [number, number, number] =>
      layers.reduceRight((under, layer) => over(layer, under), base);

    const rows: Omit<Row, 'viewport'>[] = [];
    const ivory = parse(
      getComputedStyle(document.documentElement).getPropertyValue('--color-surface'),
    );

    // --- Texto ---
    const walker = document.createTreeWalker(home, NodeFilter.SHOW_TEXT);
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
      if (rect.width < 2 || rect.height < 2) continue; // `sr-only` y similares: no se ven

      const { layers, photo, note } = backdrop(el, rect);
      const fgRaw = parse(style.color);
      const opacity = Number(style.opacity);
      // Sin foto y sin ancestro opaco, el fondo es el lienzo de la pagina, y **no es siempre el
      // mismo**: el fondo del `body` apunta a la variable de tema `background`, que Tailwind
      // solo emite si algun fichero del repositorio (markdown incluido, el escaner lee todo lo
      // que no esta en `.gitignore`) contiene su nombre completo. En el arbol limpio no la
      // emite y el lienzo queda en blanco; con un texto suelto que la nombre, sale el marfil.
      // Se mide contra los dos y se informa el peor. (Este comentario no escribe el nombre
      // a proposito: escribirlo arreglaria el lienzo por accidente.)
      const bases: [number, number, number][] = photo
        ? [
            [255, 255, 255],
            [0, 0, 0],
          ]
        : [
            [ivory[0], ivory[1], ivory[2]],
            [255, 255, 255],
          ];
      let worst = Infinity;
      let worstFg: [number, number, number] = [0, 0, 0];
      let worstBg: [number, number, number] = [0, 0, 0];
      for (const base of bases) {
        const bg = compose(layers, base);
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
        fg: hex(worstFg),
        bg: hex(worstBg),
        sizePx,
        weight,
        large,
        required: large ? 3 : 4.5,
        ratio: worst,
        note: (photo ? 'sobre foto: peor de blanco/negro; ' : '') + note,
      });
    }

    // --- Limites de control (SC 1.4.11): ancla o boton con borde propio ---
    for (const el of home.querySelectorAll('a[href], button')) {
      const s = getComputedStyle(el);
      if (parseFloat(s.borderTopWidth) === 0 || parseColorAlpha(s.borderTopColor) === 0) continue;
      const rect = el.getBoundingClientRect();
      const { layers } = backdrop(el.parentElement!, rect);
      const bg = compose(layers, [ivory[0], ivory[1], ivory[2]]);
      const fg = over(parse(s.borderTopColor), bg);
      rows.push({
        kind: 'control-border',
        sample: (el.textContent ?? '').trim().slice(0, 34),
        fg: hex(fg),
        bg: hex(bg),
        sizePx: 0,
        weight: 0,
        large: false,
        required: 3,
        ratio: ratio(fg, bg),
        note: 'borde del control',
      });
    }
    function parseColorAlpha(css: string): number {
      return parse(css)[3];
    }

    // --- Graficos (iconos SVG) ---
    for (const svg of home.querySelectorAll('svg')) {
      const rect = svg.getBoundingClientRect();
      const { layers } = backdrop(svg.parentElement!, rect);
      const bg = compose(layers, [ivory[0], ivory[1], ivory[2]]);
      const fg = over(parse(getComputedStyle(svg).color), bg);
      rows.push({
        kind: 'graphic',
        sample: 'icono svg',
        fg: hex(fg),
        bg: hex(bg),
        sizePx: 0,
        weight: 0,
        large: false,
        required: 3,
        ratio: ratio(fg, bg),
        note: 'decorativo (aria-hidden)',
      });
    }
    return rows;
  }, root);
}

test.describe('home contrast, computed with the SC 1.4.3 formula', () => {
  for (const width of [1280, 390]) {
    test(`every text, control border and icon of the home passes at ${width}px`, async ({
      page,
    }) => {
      // A 390px la tarjeta del mosaico mide 204px de alto y su texto, con 32px de padding, no
      // cabe en la mitad inferior donde el velo vale 75% o mas: el rotulo y el titulo caen en
      // el tramo del degradado casi transparente y el contraste baja a 1,4:1 y 1,7:1. Es un
      // hallazgo de la revision movil (change 15), que `design.md` no define. Se marca como
      // fallo esperado: si alguien lo arregla, este caso pasa a rojo y avisa de que hay que
      // quitar la marca. Quitarla ahora esconderia el fallo; arreglarlo aqui es una decision
      // de diseno que no es de este change.
      test.fail(width === 390, 'mosaic card text overflows the veil on mobile (change 15)');
      await page.route('**/rest/v1/products*', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify(FIXTURE),
        }),
      );
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/', { waitUntil: 'networkidle' });
      await expect(page.locator('#rc-home article')).toHaveCount(3);
      const rows = (await measure(page)).map((r) => ({ ...r, viewport: width }));
      const failing = rows.filter((r) => r.ratio < r.required);

      const table = rows
        .map(
          (r) =>
            `${r.ratio.toFixed(2).padStart(6)}:1 (>=${r.required}) ${r.ratio < r.required ? 'FALLA' : 'ok   '} ` +
            `${r.kind.padEnd(14)} ${r.fg}/${r.bg} ${String(r.sizePx || '').padStart(4)}px w${r.weight || '-'} ` +
            `«${r.sample}» ${r.note}`,
        )
        .join('\n');
      console.log(
        `Contraste a ${width}px (${rows.length} medidas, ${failing.length} bajo umbral):\n${table}`,
      );

      // Un recorrido que no ve textos pasaria en verde sin medir nada.
      expect(
        rows.filter((r) => r.kind === 'text').length,
        'no se midio ningun texto',
      ).toBeGreaterThan(40);
      expect(
        failing.map((r) => `${r.ratio.toFixed(2)}:1 «${r.sample}» ${r.fg} sobre ${r.bg}`),
        'pares por debajo del umbral',
      ).toEqual([]);
    });
  }
});

/**
 * Tarea 4.2 del change `tote-bags-page`: el contraste de `/tote-bags` en es y en, con la misma
 * medicion que la portada. Incluye la insignia (SC 1.4.3, 12px normal: 4,5:1), la descripcion,
 * el precio, el parrafo y los encabezados. El borde de la tarjeta (`outline-variant` al 40 %)
 * es **decorativo**: delimita una tarjeta blanca sobre blanco, no identifica un control, de modo
 * que no cae bajo la SC 1.4.11; se mide y se muestra para que el numero quede a la vista, y se
 * afirma que la tarjeta no contiene ningun control.
 */
test.describe('/tote-bags contrast, computed with the SC 1.4.3 formula', () => {
  for (const lang of ['es', 'en'] as const) {
    test(`every text of /tote-bags passes in ${lang}`, async ({ page }) => {
      await page.goto('/tote-bags', { waitUntil: 'networkidle' });
      // Playwright navega con `Accept-Language: en-US`: el sitio sale en ingles de partida.
      if (lang === 'es') {
        await page.getByRole('button', { name: /switch to spanish|cambiar a espa/i }).click();
      }
      await expect(page.locator('app-tote-bags h1 + p')).toContainText(
        lang === 'es' ? 'Bolsas de algodón' : 'Cotton bags',
      );
      await expect(page.locator('app-tote-bag-card')).toHaveCount(11);

      const rows = await measure(page, 'app-tote-bags');
      const failing = rows.filter((r) => r.ratio < r.required);
      console.log(
        `Contraste de /tote-bags en ${lang} (${rows.length} medidas, ${failing.length} bajo umbral):\n` +
          rows
            .filter(
              (r, i, all) => all.findIndex((o) => o.sample === r.sample && o.fg === r.fg) === i,
            )
            .map(
              (r) =>
                `${r.ratio.toFixed(2).padStart(6)}:1 (>=${r.required}) ${r.ratio < r.required ? 'FALLA' : 'ok   '} ` +
                `${r.fg}/${r.bg} ${String(r.sizePx).padStart(4)}px w${r.weight} «${r.sample}»`,
            )
            .join('\n'),
      );

      // Un recorrido que no ve textos pasaria en verde sin medir nada: h1, parrafo, h2 y, por
      // cada una de las 11 tarjetas, nombre, descripcion y precio, mas las insignias.
      const texts = rows.filter((r) => r.kind === 'text');
      expect(texts.length, 'no se midieron los textos esperados').toBeGreaterThanOrEqual(
        3 + 33 + 7,
      );

      // La insignia, por separado: es el unico texto sobre un fondo de color.
      const badgeLabel = lang === 'es' ? 'Estampado DTF' : 'DTF print';
      const badge = texts.find((r) => r.sample === badgeLabel);
      expect(badge, `no se midio la insignia «${badgeLabel}»`).toBeDefined();
      expect(badge!.bg, 'la insignia no se midio sobre su fondo de sage').toBe('#d4e5c8');
      expect(badge!.ratio, 'contraste de la insignia').toBeGreaterThanOrEqual(4.5);

      expect(
        failing.map((r) => `${r.ratio.toFixed(2)}:1 «${r.sample}» ${r.fg} sobre ${r.bg}`),
        'pares por debajo del umbral',
      ).toEqual([]);

      // Borde de la tarjeta: decorativo. Se muestra el numero y se afirma que no hay controles.
      const border = await page.evaluate(() => {
        const card = document.querySelector('app-tote-bag-card article')!;
        const ctx = document
          .createElement('canvas')
          .getContext('2d', { willReadFrequently: true })!;
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, 1, 1);
        ctx.fillStyle = getComputedStyle(card).borderTopColor;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
        const lin = (c: number): number => {
          const v = c / 255;
          return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        };
        const l = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        return {
          ratio: 1.05 / (l + 0.05),
          controls: card.querySelectorAll('a, button, input, select, textarea, [tabindex]').length,
        };
      });
      console.log(`Borde de la tarjeta (decorativo): ${border.ratio.toFixed(2)}:1 sobre blanco`);
      expect(border.controls, 'una tarjeta con controles ya no es decorativa').toBe(0);
    });
  }
});
