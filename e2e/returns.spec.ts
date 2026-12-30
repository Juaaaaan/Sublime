import { expect, test, type Locator, type Page } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/**
 * Change `policy-returns-page`, sobre el servidor construido: lo que los specs unitarios miden
 * solo en un iframe (desbordamiento, contraste) o no pueden medir (foco real por teclado).
 */
const POLICY = '/envios-y-devoluciones';

const LANGS = [
  { locale: 'es-ES', title: 'Envíos y devoluciones | Sublime Craft Art', h1: 'Envíos y devoluciones' },
  { locale: 'en-US', title: 'Shipping and returns | Sublime Craft Art', h1: 'Shipping and returns' },
] as const;

/**
 * Contraste de `target` contra el fondo **compuesto** de sus antepasados. Las capas se pintan en
 * un canvas, de fuera adentro, para que valga cualquier formato de color y cualquier alfa.
 */
async function contrast(target: Locator) {
  return target.evaluate((el) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    const paint = (color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
    };
    const read = () => Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
    const luminance = (rgb: number[]) => {
      const [r, g, b] = rgb
        .map((c) => c / 255)
        .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a: number[], b: number[]) => {
      const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
      return (high + 0.05) / (low + 0.05);
    };

    const chain: Element[] = [];
    for (let node: Element | null = el; node; node = node.parentElement) chain.unshift(node);
    // Con imagen de fondo u opacidad en la cadena, el calculo por capas no valdria.
    const unsupported = chain.filter((node) => {
      const s = getComputedStyle(node);
      return s.backgroundImage !== 'none' || s.opacity !== '1';
    }).length;

    const over = (color?: string) => {
      paint('#fff');
      for (const node of chain) paint(getComputedStyle(node).backgroundColor);
      if (color) paint(color);
      return read();
    };
    const style = getComputedStyle(el);
    const background = over();
    return {
      unsupported,
      background: background.join(','),
      text: ratio(over(style.color), background),
      ring: ratio(over(style.outlineColor), background),
      ringStyle: style.outlineStyle,
      ringWidth: parseFloat(style.outlineWidth),
    };
  });
}

/** Tabula desde el principio hasta enfocar `target`, para que aplique `:focus-visible`. */
async function tabTo(page: Page, target: Locator) {
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(target).toBeFocused();
}

test.beforeEach(async ({ page }) => {
  await stubVercelInsights(page);
});

for (const { locale, title, h1 } of LANGS) {
  test.describe(`${POLICY} (${locale})`, () => {
    test.use({ locale });

    test('has its own title and heading, linked from the footer and not the header', async ({
      page,
    }) => {
      await page.goto(POLICY, { waitUntil: 'networkidle' });

      await expect(page).toHaveTitle(title);
      await expect(page.locator('app-returns h1')).toHaveText(h1);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{40,}/);
      await expect(page.locator(`footer a[href="${POLICY}"]`)).toHaveText(h1);
      await expect(page.locator(`header a[href="${POLICY}"]`)).toHaveCount(0);
      await expect(page.locator('app-returns [data-pending]')).toHaveCount(6);
    });

    for (const width of [320, 390]) {
      test(`does not scroll sideways at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(POLICY, { waitUntil: 'networkidle' });
        await expect(page.locator('app-returns h1')).toHaveText(h1);

        const measured = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
          outside: Array.from(document.querySelectorAll('app-returns *'))
            .filter((el) => {
              const box = el.getBoundingClientRect();
              return box.width > 0 && (box.left < -0.5 || box.right > window.innerWidth + 0.5);
            })
            .map((el) => `${el.tagName.toLowerCase()} ${el.textContent?.trim().slice(0, 30)}`),
        }));
        console.log(`${locale} ${width}px: scrollWidth ${measured.scroll}/${measured.client}`);
        expect(measured.scroll).toBeLessThanOrEqual(width);
        expect(measured.outside).toEqual([]);
      });
    }

    test('keeps all its text at 4.5:1 and the contact link rings at 3:1', async ({ page }) => {
      await page.goto(POLICY, { waitUntil: 'networkidle' });
      const written = page.locator('app-returns :is(h1, h2, h3, p, dt, li, span, a)');
      const count = await written.count();
      expect(count).toBeGreaterThan(30);
      let lowest = Infinity;
      for (let i = 0; i < count; i++) {
        const measured = await contrast(written.nth(i));
        expect(measured.unsupported).toBe(0);
        lowest = Math.min(lowest, measured.text);
      }
      console.log(`${locale}: lowest text contrast ${lowest.toFixed(2)}`);
      expect(lowest).toBeGreaterThanOrEqual(4.5);

      // En orden de tabulacion: primero el de desistimiento, despues el de danos.
      for (const section of ['withdrawal', 'damage']) {
        const link = page.locator(`app-returns [data-section="${section}"] a[href="/contacto"]`);
        await tabTo(page, link);
        // El boton transiciona: el anillo se mide cuando ya ha llegado a su valor final.
        await page.waitForTimeout(500);
        const focused = await contrast(link);
        console.log(`${locale}: ${section} contact ring ${focused.ring.toFixed(2)}`);
        expect(focused.ringStyle).not.toBe('none');
        expect(focused.ringWidth).toBeGreaterThanOrEqual(2);
        expect(focused.ring).toBeGreaterThanOrEqual(3);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    });

    test('the /cuidados policy link reads and shows its ring on the dark section', async ({
      page,
    }) => {
      await page.goto('/cuidados', { waitUntil: 'networkidle' });
      const link = page.locator(`app-shipping-section a[href="${POLICY}"]`);
      await tabTo(page, link);
      const measured = await contrast(link);
      console.log(
        `${locale}: /cuidados link on rgb(${measured.background}) text ${measured.text.toFixed(2)} ring ${measured.ring.toFixed(2)}`,
      );

      expect(measured.unsupported).toBe(0);
      expect(measured.text).toBeGreaterThanOrEqual(4.5);
      expect(measured.ringStyle).not.toBe('none');
      expect(measured.ringWidth).toBeGreaterThanOrEqual(2);
      expect(measured.ring).toBeGreaterThanOrEqual(3);
    });
  });
}
