import { expect, test } from '@playwright/test';

import { ROUTES } from './routes';

/** Tema oscuro: arranque, conmutador, memoria y contraste calculado de los textos. */

const theme = () => document.documentElement.dataset['theme'];

test.describe('system dark', () => {
  test.use({ colorScheme: 'dark' });

  test('the first paint is already dark and the choice survives a reload', async ({ page }) => {
    await page.goto('/');
    expect(await page.evaluate(theme)).toBe('dark');

    const toggle = page.getByRole('button', { name: /^(Modo oscuro|Dark mode)$/ });
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await page.reload();
    expect(await page.evaluate(theme)).toBe('light');
  });

  for (const route of ROUTES) {
    test(`text contrast in dark on ${route.path}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
      await page.goto(route.path);
      await page.waitForLoadState('networkidle');

      const failures = await page.evaluate(() => {
        type RGB = [number, number, number];
        const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
        const parse = (css: string): [number, number, number, number] => {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = css;
          ctx.fillRect(0, 0, 1, 1);
          const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
          return [r, g, b, a / 255];
        };
        const lum = (c: RGB): number => {
          const [r, g, b] = c.map((v) => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };

        const out: string[] = [];
        for (const el of Array.from(document.body.querySelectorAll<HTMLElement>('*'))) {
          const text = Array.from(el.childNodes)
            .filter((n) => n.nodeType === Node.TEXT_NODE)
            .map((n) => n.textContent!.trim())
            .join('');
          const box = el.getBoundingClientRect();
          // Un signo suelto (vinetas) es adorno.
          if (!/[\p{L}\p{N}]/u.test(text) || box.width < 2 || box.height < 2 || el.closest('.sr-only, option')) continue;

          // Sobre una foto o un degradado el fondo real no se conoce: eso lo cubre la captura.
          const figure = el.closest('figure, a, article, li, div');
          const layers: [number, number, number, number][] = [];
          let unknown = !!figure?.querySelector(':scope > img, :scope > div > img');
          for (let node: HTMLElement | null = el; node; node = node.parentElement) {
            const style = getComputedStyle(node);
            if (style.backgroundImage.includes('gradient')) unknown = true;
            const bg = parse(style.backgroundColor);
            layers.push(bg);
            if (bg[3] === 1) break;
          }
          if (unknown) continue;

          const bg = layers.reverse().reduce<RGB>(
            (under, top) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])) as RGB,
            [255, 255, 255],
          );
          const style = getComputedStyle(el);
          const fg = parse(style.color);
          const ink = [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3])) as RGB;
          const [hi, lo] = [lum(ink), lum(bg)].sort((a, b) => b - a);
          const ratio = (hi + 0.05) / (lo + 0.05);
          const size = parseFloat(style.fontSize);
          const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
          if (ratio < (large ? 3 : 4.5)) {
            out.push(`${ratio.toFixed(2)} «${text.slice(0, 40)}» ${el.className}`);
          }
        }
        return out;
      });

      expect(failures).toEqual([]);
    });
  }
});
