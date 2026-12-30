import { expect, test, type Locator, type Page } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/**
 * Change `legal-pages`, tarea 2.3, sobre el servidor construido: lo que el spec unitario mide
 * solo en un iframe (desbordamiento, contraste) o no puede medir (foco real por teclado).
 */
const PAGE = '/aviso-legal';

const LANGS = [
  {
    locale: 'es-ES',
    title: 'Aviso legal | Sublime Craft Art',
    h1: 'Aviso legal',
    pending: 'Pendiente de rellenar',
  },
  {
    locale: 'en-US',
    title: 'Legal notice | Sublime Craft Art',
    h1: 'Legal notice',
    pending: 'To be completed',
  },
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

for (const { locale, title, h1, pending } of LANGS) {
  test.describe(`${PAGE} (${locale})`, () => {
    test.use({ locale });

    test('has its own title, heading, language and pending markers', async ({ page }) => {
      await page.goto(PAGE, { waitUntil: 'networkidle' });

      await expect(page).toHaveTitle(title);
      await expect(page.locator('html')).toHaveAttribute('lang', locale.slice(0, 2));
      await expect(page.locator('app-legal-notice h1')).toHaveText(h1);
      await expect(page.locator('app-legal-notice h1')).toHaveCount(1);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{40,}/);
      const markers = page.locator('app-legal-notice [data-pending]');
      await expect(markers).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        await expect(markers.nth(i)).toBeVisible();
        await expect(markers.nth(i)).toHaveText(pending);
      }
    });

    for (const href of ['/politica-de-privacidad', '/terminos-y-condiciones']) {
      test(`the link to ${href} is operable and lands on a different page`, async ({ page }) => {
        await page.goto(PAGE, { waitUntil: 'networkidle' });
        const link = page.locator(`app-legal-notice a[href="${href}"]`);
        await expect(link).toBeVisible();
        expect((await link.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);

        await link.click();
        await expect(page).toHaveURL(new RegExp(`${href}$`));
        const heading = page.locator('h1');
        await expect(heading).toHaveCount(1);
        await expect(heading).not.toHaveText(h1);
      });
    }

    for (const width of [320, 390]) {
      test(`does not scroll sideways at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(PAGE, { waitUntil: 'networkidle' });
        await expect(page.locator('app-legal-notice h1')).toHaveText(h1);

        const measured = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
          outside: Array.from(document.querySelectorAll('app-legal-notice *'))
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

    test('keeps all its text at 4.5:1 and the links ring at 3:1 by keyboard', async ({ page }) => {
      await page.goto(PAGE, { waitUntil: 'networkidle' });
      const written = page.locator('app-legal-notice :is(h1, h2, h3, p, dt, dd, span, a)');
      const count = await written.count();
      expect(count).toBeGreaterThan(20);
      let lowest = Infinity;
      for (let i = 0; i < count; i++) {
        const measured = await contrast(written.nth(i));
        expect(measured.unsupported).toBe(0);
        lowest = Math.min(lowest, measured.text);
      }
      console.log(`${locale}: lowest text contrast ${lowest.toFixed(2)}`);
      expect(lowest).toBeGreaterThanOrEqual(4.5);

      for (const href of [
        'mailto:',
        'tel:',
        '/politica-de-privacidad',
        '/terminos-y-condiciones',
      ]) {
        const link = page.locator(`app-legal-notice a[href^="${href}"]`);
        await tabTo(page, link);
        await page.waitForTimeout(500);
        const focused = await contrast(link);
        console.log(`${locale}: ${href} ring ${focused.ring.toFixed(2)}`);
        expect(focused.ringStyle).not.toBe('none');
        expect(focused.ringWidth).toBeGreaterThanOrEqual(2);
        expect(focused.ring).toBeGreaterThanOrEqual(3);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    });
  });
}
