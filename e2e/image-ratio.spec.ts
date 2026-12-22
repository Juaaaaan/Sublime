import { expect, test } from '@playwright/test';
import { stubVercelInsights } from './vercel';

/**
 * Avisos de `NgOptimizedImage` en `/personaliza`. NG02952 (proporcion renderizada distinta de
 * la intrinseca) y NG02955 (LCP sin `priority`) **solo existen en modo desarrollo**, asi que
 * esta prueba va etiquetada `@dev` y exige `npm run build:dev`: contra produccion no
 * verificaria nada, y por eso falla con un mensaje explicito en vez de saltarse.
 */
const DEV_MODE_MARKER = 'Angular is running in development mode';
const IMAGE_CODES = ['NG02952', 'NG02955'];

test.describe('NgOptimizedImage warnings', () => {
  test.beforeEach(async ({ page }) => {
    await stubVercelInsights(page);
  });

  for (const width of [390, 768, 1280]) {
    test(`@dev /personaliza emits no image warning at ${width}px`, async ({ page }) => {
      const texts: string[] = [];
      page.on('console', (message) => texts.push(message.text()));
      await page.setViewportSize({ width, height: 900 });

      await page.goto('/personaliza', { waitUntil: 'networkidle' });

      expect(
        texts.some((t) => t.includes(DEV_MODE_MARKER)),
        'Los avisos de imagen solo se emiten en desarrollo. Ejecuta `npm run build:dev`.',
      ).toBe(true);
      const warnings = texts.filter((t) => IMAGE_CODES.some((code) => t.includes(code)));
      expect(warnings, `avisos de imagen en /personaliza a ${width}px`).toEqual([]);
    });
  }

  // La primera bolsa es el LCP: sin `priority` salta NG02955.
  for (const width of [390, 768, 1280]) {
    test(`@dev /tote-bags emits no image warning at ${width}px`, async ({ page }) => {
      const texts: string[] = [];
      page.on('console', (message) => texts.push(message.text()));
      await page.setViewportSize({ width, height: 900 });

      await page.goto('/tote-bags', { waitUntil: 'networkidle' });
      const first = page.locator('app-tote-bag-card img').first();
      await expect(first).toHaveAttribute('fetchpriority', 'high');
      // El aviso de LCP llega desde un PerformanceObserver, despues de la carga.
      await page.waitForTimeout(1000);

      expect(
        texts.some((t) => t.includes(DEV_MODE_MARKER)),
        'Los avisos de imagen solo se emiten en desarrollo. Ejecuta `npm run build:dev`.',
      ).toBe(true);
      expect(
        texts.filter((t) => /NG0?29\d\d/.test(t)),
        `avisos de imagen en /tote-bags a ${width}px`,
      ).toEqual([]);
    });
  }
});
