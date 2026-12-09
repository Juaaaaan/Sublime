import { expect, test } from '@playwright/test';

/**
 * Change `legal-pages`: el enlace a la politica de privacidad tiene que leerse como parte de la
 * nota de datos, no como un bloque aparte. Se mide en el navegador: el aire visible entre la
 * ultima linea de la nota y el texto del enlace, y el alto de la caja pulsable.
 */
const PAGES = [
  { path: '/contacto', name: 'contacto' },
  { path: '/personaliza', name: 'personaliza' },
  { path: '/talleres', name: 'talleres' },
] as const;

for (const width of [320, 1280]) {
  for (const { path, name } of PAGES) {
    test(`${name}: the privacy link hugs the data note at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path, { waitUntil: 'networkidle' });

      const link = page.locator('a[href="/politica-de-privacidad"]').first();
      await link.scrollIntoViewIfNeeded();
      await expect(link).toBeVisible();

      const m = await link.evaluate((a) => {
        const lastLine = (el: Element): DOMRect => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const rects = Array.from(range.getClientRects());
          return rects[rects.length - 1];
        };
        const note = a.previousElementSibling as Element;
        const noteRect = lastLine(note);
        const textRect = lastLine(a);
        return {
          gap: textRect.top - noteRect.bottom,
          height: a.getBoundingClientRect().height,
          noteTag: note.tagName,
        };
      });
      console.log(`privacy-link ${name} ${width}px gap=${m.gap}px height=${m.height}px`);
      expect(m.noteTag).toBe('P');
      expect(m.gap).toBeLessThanOrEqual(12);
      expect(m.height).toBeGreaterThanOrEqual(44);
    });
  }
}
