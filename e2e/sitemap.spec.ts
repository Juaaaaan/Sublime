import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

/**
 * Tarea 1.4 del change `seo-a11y-polish`: el sitemap y `robots.txt` dicen lo mismo que las
 * rutas. Es un spec de Playwright (Node, sin navegador) y no de Karma porque los specs de
 * Karma corren en el navegador y no pueden leer `public/`; mismo motivo que `test:ssr`.
 *
 * Las rutas indexables son las de `app.routes.ts` con `data.seo` y sin `noindex`: una ruta
 * nueva sin entrada en el sitemap, o `/carrito` dentro de él, hace fallar el test.
 */

const ORIGIN = 'https://www.sublimecraftart.es';

function indexablePaths(): string[] {
  const source = readFileSync('src/app/app.routes.ts', 'utf8');
  const blocks = source.match(/\{\s*path: '[^']*'[\s\S]*?loadComponent/g) ?? [];
  return blocks
    .filter((block) => /data: \{[^}]*seo:/.test(block) && !/noindex:\s*true/.test(block))
    .map((block) => `/${/path: '([^']*)'/.exec(block)![1]}`);
}

const sitemapPaths = () =>
  [...readFileSync('public/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
    m[1].replace(ORIGIN, '').replace(/^$/, '/'),
  );

test('the sitemap lists exactly the indexable routes', () => {
  const expected = indexablePaths();
  expect(expected.length).toBeGreaterThan(8);
  expect(expected).toContain('/talleres');
  expect(expected).not.toContain('/carrito');
  expect(sitemapPaths().sort()).toEqual(expected.sort());
});

test('the sitemap does not list the cart', () => {
  expect(readFileSync('public/sitemap.xml', 'utf8')).not.toContain('/carrito');
});

test('robots.txt allows crawling and points at the sitemap', () => {
  const robots = readFileSync('public/robots.txt', 'utf8');
  expect(robots).toMatch(/^Allow: \/$/m);
  expect(robots).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
});
